#!/bin/bash
# Backup and Recovery System for Band CMS Platform
# Comprehensive backup solution with encryption and retention management

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
DOCKER_COMPOSE_FILE="$PROJECT_ROOT/docker/docker-compose.yml"
ENV_FILE="$PROJECT_ROOT/docker/.env"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

log_info() {
    log "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    log "${GREEN}✅ $1${NC}"
}

log_warning() {
    log "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    log "${RED}❌ $1${NC}"
}

# Load environment variables
load_environment() {
    if [[ -f "$ENV_FILE" ]]; then
        set -a
        source "$ENV_FILE"
        set +a
        log_success "Environment loaded from $ENV_FILE"
    else
        log_error "Environment file not found: $ENV_FILE"
        exit 1
    fi
    
    # Set backup defaults
    export BACKUP_RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-30}
    export BACKUP_COMPRESSION=${BACKUP_COMPRESSION:-"gzip"}
    export BACKUP_ENCRYPTION=${BACKUP_ENCRYPTION:-"false"}
    export BACKUP_ENCRYPTION_KEY=${BACKUP_ENCRYPTION_KEY:-""}
    export BACKUP_S3_ENABLED=${BACKUP_S3_ENABLED:-"false"}
    export BACKUP_S3_BUCKET=${BACKUP_S3_BUCKET:-""}
    export BACKUP_S3_REGION=${BACKUP_S3_REGION:-"us-east-1"}
}

# Create backup directory structure
create_backup_structure() {
    local backup_root="$PROJECT_ROOT/backups"
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_dir="$backup_root/$timestamp"
    
    mkdir -p "$backup_dir"/{database,uploads,logs,config}
    echo "$backup_dir"
}

# Database backup
backup_database() {
    local backup_dir="$1"
    local backup_file="$backup_dir/database/database_backup.sql"
    
    log_info "Creating database backup..."
    
    # Check if database container is running
    if ! docker-compose -f "$DOCKER_COMPOSE_FILE" ps postgres | grep -q "Up"; then
        log_warning "Database container is not running, starting it..."
        docker-compose -f "$DOCKER_COMPOSE_FILE" up -d postgres
        sleep 10
    fi
    
    # Create database backup with custom format for better compression and parallel restore
    if docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres pg_dump \
        -U "$POSTGRES_USER" \
        -d "$POSTGRES_DB" \
        --format=custom \
        --compress=9 \
        --no-owner \
        --no-privileges \
        --verbose \
        --file=/tmp/backup.dump 2>/dev/null; then
        
        # Copy backup from container to host
        docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres cat /tmp/backup.dump > "$backup_file.dump"
        
        # Also create SQL format for manual inspection
        docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres pg_dump \
            -U "$POSTGRES_USER" \
            -d "$POSTGRES_DB" \
            --no-owner \
            --no-privileges \
            --clean \
            --if-exists > "$backup_file"
        
        # Clean up temp file in container
        docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres rm -f /tmp/backup.dump
        
        log_success "Database backup created: $backup_file"
        
        # Get database statistics
        local db_size=$(docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -t -c "SELECT pg_size_pretty(pg_database_size('$POSTGRES_DB'));" | tr -d ' ')
        local table_count=$(docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -t -c "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';" | tr -d ' ')
        
        echo "Database Size: $db_size" > "$backup_dir/database/stats.txt"
        echo "Table Count: $table_count" >> "$backup_dir/database/stats.txt"
        echo "Backup Time: $(date)" >> "$backup_dir/database/stats.txt"
        
        return 0
    else
        log_error "Database backup failed"
        return 1
    fi
}

# Upload files backup
backup_uploads() {
    local backup_dir="$1"
    local uploads_dir="$PROJECT_ROOT/uploads"
    local backup_file="$backup_dir/uploads/uploads_backup.tar"
    
    log_info "Creating uploads backup..."
    
    if [[ -d "$uploads_dir" ]]; then
        # Create tar archive with progress
        tar -cf "$backup_file" -C "$PROJECT_ROOT" uploads/ 2>/dev/null
        
        if [[ $? -eq 0 ]]; then
            # Get upload statistics
            local file_count=$(find "$uploads_dir" -type f | wc -l)
            local total_size=$(du -sh "$uploads_dir" | cut -f1)
            
            echo "File Count: $file_count" > "$backup_dir/uploads/stats.txt"
            echo "Total Size: $total_size" >> "$backup_dir/uploads/stats.txt"
            echo "Backup Time: $(date)" >> "$backup_dir/uploads/stats.txt"
            
            log_success "Uploads backup created: $backup_file"
            return 0
        else
            log_error "Uploads backup failed"
            return 1
        fi
    else
        log_info "No uploads directory found, skipping..."
        echo "No uploads directory found" > "$backup_dir/uploads/stats.txt"
        return 0
    fi
}

# Application logs backup
backup_logs() {
    local backup_dir="$1"
    local logs_dir="$PROJECT_ROOT/logs"
    local backup_file="$backup_dir/logs/logs_backup.tar"
    
    log_info "Creating logs backup..."
    
    if [[ -d "$logs_dir" ]]; then
        # Only backup logs from last 7 days to keep backup size manageable
        find "$logs_dir" -name "*.log" -mtime -7 -exec tar -rf "$backup_file" {} \; 2>/dev/null
        
        if [[ $? -eq 0 ]]; then
            local log_count=$(find "$logs_dir" -name "*.log" -mtime -7 | wc -l)
            
            echo "Log Files (last 7 days): $log_count" > "$backup_dir/logs/stats.txt"
            echo "Backup Time: $(date)" >> "$backup_dir/logs/stats.txt"
            
            log_success "Logs backup created: $backup_file"
        else
            log_warning "Logs backup failed or no recent logs found"
        fi
    else
        log_info "No logs directory found, skipping..."
        echo "No logs directory found" > "$backup_dir/logs/stats.txt"
    fi
    
    return 0
}

# Configuration backup
backup_config() {
    local backup_dir="$1"
    local config_backup_dir="$backup_dir/config"
    
    log_info "Creating configuration backup..."
    
    # Copy important configuration files
    cp "$ENV_FILE" "$config_backup_dir/.env" 2>/dev/null || log_warning "Could not backup .env file"
    cp "$DOCKER_COMPOSE_FILE" "$config_backup_dir/docker-compose.yml" 2>/dev/null || log_warning "Could not backup docker-compose.yml"
    cp "$PROJECT_ROOT/package.json" "$config_backup_dir/package.json" 2>/dev/null || log_warning "Could not backup package.json"
    cp "$PROJECT_ROOT/next.config.ts" "$config_backup_dir/next.config.ts" 2>/dev/null || log_warning "Could not backup next.config.ts"
    
    # Copy Prisma schema if exists
    if [[ -f "$PROJECT_ROOT/prisma/schema.prisma" ]]; then
        mkdir -p "$config_backup_dir/prisma"
        cp "$PROJECT_ROOT/prisma/schema.prisma" "$config_backup_dir/prisma/"
    fi
    
    # Copy nginx config if exists
    if [[ -f "$PROJECT_ROOT/docker/nginx/nginx.conf" ]]; then
        mkdir -p "$config_backup_dir/nginx"
        cp "$PROJECT_ROOT/docker/nginx/nginx.conf" "$config_backup_dir/nginx/"
    fi
    
    # Create backup manifest
    echo "Configuration backup created at: $(date)" > "$config_backup_dir/manifest.txt"
    echo "Git commit: $(git rev-parse HEAD 2>/dev/null || echo 'unknown')" >> "$config_backup_dir/manifest.txt"
    echo "Git branch: $(git branch --show-current 2>/dev/null || echo 'unknown')" >> "$config_backup_dir/manifest.txt"
    
    log_success "Configuration backup created"
    return 0
}

# Compress backup
compress_backup() {
    local backup_dir="$1"
    local compressed_file="${backup_dir}.tar.gz"
    
    log_info "Compressing backup..."
    
    case "$BACKUP_COMPRESSION" in
        "gzip")
            tar -czf "$compressed_file" -C "$(dirname "$backup_dir")" "$(basename "$backup_dir")"
            ;;
        "xz")
            tar -cJf "${backup_dir}.tar.xz" -C "$(dirname "$backup_dir")" "$(basename "$backup_dir")"
            compressed_file="${backup_dir}.tar.xz"
            ;;
        "none")
            compressed_file="$backup_dir"
            ;;
        *)
            log_warning "Unknown compression method: $BACKUP_COMPRESSION, using gzip"
            tar -czf "$compressed_file" -C "$(dirname "$backup_dir")" "$(basename "$backup_dir")"
            ;;
    esac
    
    if [[ "$compressed_file" != "$backup_dir" ]]; then
        # Remove uncompressed directory
        rm -rf "$backup_dir"
        log_success "Backup compressed: $compressed_file"
    fi
    
    echo "$compressed_file"
}

# Encrypt backup
encrypt_backup() {
    local backup_file="$1"
    local encrypted_file="${backup_file}.enc"
    
    if [[ "$BACKUP_ENCRYPTION" != "true" ]] || [[ -z "$BACKUP_ENCRYPTION_KEY" ]]; then
        echo "$backup_file"
        return 0
    fi
    
    log_info "Encrypting backup..."
    
    # Use OpenSSL for encryption
    if openssl enc -aes-256-cbc -salt -in "$backup_file" -out "$encrypted_file" -k "$BACKUP_ENCRYPTION_KEY"; then
        rm -f "$backup_file"
        log_success "Backup encrypted: $encrypted_file"
        echo "$encrypted_file"
    else
        log_error "Backup encryption failed"
        echo "$backup_file"
    fi
}

# Upload to S3
upload_to_s3() {
    local backup_file="$1"
    
    if [[ "$BACKUP_S3_ENABLED" != "true" ]] || [[ -z "$BACKUP_S3_BUCKET" ]]; then
        return 0
    fi
    
    log_info "Uploading backup to S3..."
    
    # Check if AWS CLI is available
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI not found, skipping S3 upload"
        return 1
    fi
    
    local s3_key="backups/$(basename "$backup_file")"
    
    if aws s3 cp "$backup_file" "s3://$BACKUP_S3_BUCKET/$s3_key" --region "$BACKUP_S3_REGION"; then
        log_success "Backup uploaded to S3: s3://$BACKUP_S3_BUCKET/$s3_key"
        return 0
    else
        log_error "S3 upload failed"
        return 1
    fi
}

# Clean old backups
clean_old_backups() {
    local backup_root="$PROJECT_ROOT/backups"
    
    log_info "Cleaning old backups (retention: ${BACKUP_RETENTION_DAYS} days)..."
    
    if [[ -d "$backup_root" ]]; then
        # Find and remove old backup files
        find "$backup_root" -name "*.tar.gz" -o -name "*.tar.xz" -o -name "*.enc" | while read -r backup_file; do
            if [[ $(find "$backup_file" -mtime +"$BACKUP_RETENTION_DAYS") ]]; then
                rm -f "$backup_file"
                log_info "Removed old backup: $(basename "$backup_file")"
            fi
        done
        
        # Remove empty directories
        find "$backup_root" -type d -empty -delete 2>/dev/null || true
        
        log_success "Old backup cleanup completed"
    fi
}

# Restore database
restore_database() {
    local backup_file="$1"
    
    if [[ ! -f "$backup_file" ]]; then
        log_error "Backup file not found: $backup_file"
        return 1
    fi
    
    log_warning "This will REPLACE the current database. Are you sure? (y/N)"
    read -r confirmation
    
    if [[ "$confirmation" != "y" && "$confirmation" != "Y" ]]; then
        log_info "Database restore cancelled"
        return 0
    fi
    
    log_info "Restoring database from: $backup_file"
    
    # Start database container
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d postgres
    sleep 10
    
    # Check file extension to determine restore method
    if [[ "$backup_file" == *.dump ]]; then
        # Custom format backup
        cat "$backup_file" | docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres pg_restore \
            -U "$POSTGRES_USER" \
            -d "$POSTGRES_DB" \
            --clean \
            --if-exists \
            --verbose
    else
        # SQL format backup
        cat "$backup_file" | docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql \
            -U "$POSTGRES_USER" \
            -d "$POSTGRES_DB"
    fi
    
    if [[ $? -eq 0 ]]; then
        log_success "Database restore completed"
        return 0
    else
        log_error "Database restore failed"
        return 1
    fi
}

# Restore uploads
restore_uploads() {
    local backup_file="$1"
    local restore_dir="$PROJECT_ROOT/uploads"
    
    if [[ ! -f "$backup_file" ]]; then
        log_error "Backup file not found: $backup_file"
        return 1
    fi
    
    log_warning "This will REPLACE all upload files. Are you sure? (y/N)"
    read -r confirmation
    
    if [[ "$confirmation" != "y" && "$confirmation" != "Y" ]]; then
        log_info "Uploads restore cancelled"
        return 0
    fi
    
    log_info "Restoring uploads from: $backup_file"
    
    # Remove existing uploads
    rm -rf "$restore_dir"
    
    # Extract backup
    tar -xf "$backup_file" -C "$PROJECT_ROOT"
    
    if [[ $? -eq 0 ]]; then
        log_success "Uploads restore completed"
        return 0
    else
        log_error "Uploads restore failed"
        return 1
    fi
}

# List available backups
list_backups() {
    local backup_root="$PROJECT_ROOT/backups"
    
    log_info "Available backups:"
    
    if [[ -d "$backup_root" ]]; then
        find "$backup_root" -name "*.tar.gz" -o -name "*.tar.xz" -o -name "*.enc" | sort -r | while read -r backup_file; do
            local size=$(du -h "$backup_file" | cut -f1)
            local date=$(date -r "$backup_file" '+%Y-%m-%d %H:%M:%S')
            echo "  $(basename "$backup_file") - $size - $date"
        done
    else
        log_info "No backups directory found"
    fi
}

# Verify backup integrity
verify_backup() {
    local backup_file="$1"
    
    if [[ ! -f "$backup_file" ]]; then
        log_error "Backup file not found: $backup_file"
        return 1
    fi
    
    log_info "Verifying backup integrity: $(basename "$backup_file")"
    
    # Check if file is encrypted
    if [[ "$backup_file" == *.enc ]]; then
        if [[ -z "$BACKUP_ENCRYPTION_KEY" ]]; then
            log_error "Encryption key required for encrypted backup"
            return 1
        fi
        
        # Test decryption
        if openssl enc -aes-256-cbc -d -in "$backup_file" -k "$BACKUP_ENCRYPTION_KEY" >/dev/null 2>&1; then
            log_success "Backup decryption test passed"
        else
            log_error "Backup decryption test failed"
            return 1
        fi
    elif [[ "$backup_file" == *.tar.gz ]]; then
        # Test gzip integrity
        if gzip -t "$backup_file" 2>/dev/null; then
            log_success "Backup compression integrity verified"
        else
            log_error "Backup compression integrity check failed"
            return 1
        fi
    elif [[ "$backup_file" == *.tar.xz ]]; then
        # Test xz integrity
        if xz -t "$backup_file" 2>/dev/null; then
            log_success "Backup compression integrity verified"
        else
            log_error "Backup compression integrity check failed"
            return 1
        fi
    fi
    
    log_success "Backup integrity verification completed"
    return 0
}

# Main backup function
create_backup() {
    local start_time=$(date +%s)
    
    log_info "🗄️ Starting backup creation..."
    
    # Create backup directory structure
    local backup_dir=$(create_backup_structure)
    log_info "Backup directory: $backup_dir"
    
    local backup_success=true
    
    # Perform backups
    backup_database "$backup_dir" || backup_success=false
    backup_uploads "$backup_dir" || backup_success=false
    backup_logs "$backup_dir" || backup_success=false
    backup_config "$backup_dir" || backup_success=false
    
    if [[ "$backup_success" != "true" ]]; then
        log_error "Some backup components failed"
        return 1
    fi
    
    # Compress backup
    local compressed_file=$(compress_backup "$backup_dir")
    
    # Encrypt backup
    local final_file=$(encrypt_backup "$compressed_file")
    
    # Upload to S3 if configured
    upload_to_s3 "$final_file"
    
    # Clean old backups
    clean_old_backups
    
    # Calculate backup time
    local end_time=$(date +%s)
    local duration=$((end_time - start_time))
    local file_size=$(du -h "$final_file" | cut -f1)
    
    log_success "🎉 Backup completed in ${duration}s"
    log_info "Backup file: $(basename "$final_file") ($file_size)"
    
    # Verify backup
    verify_backup "$final_file"
}

# Main function
main() {
    case "${1:-backup}" in
        backup|create)
            load_environment
            create_backup
            ;;
        restore-db)
            if [[ -z "$2" ]]; then
                log_error "Usage: $0 restore-db <backup_file>"
                exit 1
            fi
            load_environment
            restore_database "$2"
            ;;
        restore-uploads)
            if [[ -z "$2" ]]; then
                log_error "Usage: $0 restore-uploads <backup_file>"
                exit 1
            fi
            load_environment
            restore_uploads "$2"
            ;;
        list)
            list_backups
            ;;
        verify)
            if [[ -z "$2" ]]; then
                log_error "Usage: $0 verify <backup_file>"
                exit 1
            fi
            load_environment
            verify_backup "$2"
            ;;
        cleanup)
            load_environment
            clean_old_backups
            ;;
        *)
            echo "Usage: $0 {backup|restore-db|restore-uploads|list|verify|cleanup}"
            echo ""
            echo "Commands:"
            echo "  backup (default)    - Create full backup"
            echo "  restore-db <file>   - Restore database from backup"
            echo "  restore-uploads <file> - Restore uploads from backup"
            echo "  list               - List available backups"
            echo "  verify <file>      - Verify backup integrity"
            echo "  cleanup            - Remove old backups"
            exit 1
            ;;
    esac
}

# Signal handlers for graceful shutdown
trap 'log_warning "Backup interrupted"; exit 130' INT TERM

# Run main function
main "$@"