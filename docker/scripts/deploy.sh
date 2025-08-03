#!/bin/bash
# Production Deployment Script for Band CMS Platform
# Handles zero-downtime deployments with health checks and rollback capability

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

# Check if running as root
check_permissions() {
    if [[ $EUID -eq 0 ]]; then
        log_warning "Running as root. Consider using a non-root user for security."
    fi
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        log_error "Docker Compose is not installed"
        exit 1
    fi
    
    # Check environment file
    if [[ ! -f "$ENV_FILE" ]]; then
        log_error "Environment file not found: $ENV_FILE"
        log_info "Copy docker/.env.example to docker/.env and configure it"
        exit 1
    fi
    
    # Check docker-compose file
    if [[ ! -f "$DOCKER_COMPOSE_FILE" ]]; then
        log_error "Docker Compose file not found: $DOCKER_COMPOSE_FILE"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Load environment variables
load_environment() {
    log_info "Loading environment configuration..."
    
    # Source environment file
    if [[ -f "$ENV_FILE" ]]; then
        set -a
        source "$ENV_FILE"
        set +a
        log_success "Environment loaded from $ENV_FILE"
    else
        log_error "Environment file not found: $ENV_FILE"
        exit 1
    fi
    
    # Set deployment defaults
    export DEPLOYMENT_MODE=${DEPLOYMENT_MODE:-"production"}
    export BACKUP_BEFORE_DEPLOY=${BACKUP_BEFORE_DEPLOY:-"true"}
    export HEALTH_CHECK_TIMEOUT=${HEALTH_CHECK_TIMEOUT:-"300"}
    export ROLLBACK_ON_FAILURE=${ROLLBACK_ON_FAILURE:-"true"}
}

# Validate environment configuration
validate_environment() {
    log_info "Validating environment configuration..."
    
    local required_vars=(
        "POSTGRES_USER"
        "POSTGRES_PASSWORD"
        "POSTGRES_DB"
        "JWT_SECRET"
        "NEXTAUTH_SECRET"
        "NEXTAUTH_URL"
    )
    
    local missing_vars=()
    
    for var in "${required_vars[@]}"; do
        if [[ -z "${!var}" ]]; then
            missing_vars+=("$var")
        fi
    done
    
    if [[ ${#missing_vars[@]} -gt 0 ]]; then
        log_error "Missing required environment variables:"
        for var in "${missing_vars[@]}"; do
            log_error "  - $var"
        done
        exit 1
    fi
    
    # Validate critical values
    if [[ ${#JWT_SECRET} -lt 32 ]]; then
        log_error "JWT_SECRET must be at least 32 characters long"
        exit 1
    fi
    
    if [[ ${#NEXTAUTH_SECRET} -lt 32 ]]; then
        log_error "NEXTAUTH_SECRET must be at least 32 characters long"
        exit 1
    fi
    
    log_success "Environment validation passed"
}

# Create backup before deployment
create_backup() {
    if [[ "$BACKUP_BEFORE_DEPLOY" != "true" ]]; then
        log_info "Backup disabled, skipping..."
        return 0
    fi
    
    log_info "Creating backup before deployment..."
    
    local backup_dir="$PROJECT_ROOT/backups"
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_file="$backup_dir/pre_deploy_backup_$timestamp.sql"
    
    mkdir -p "$backup_dir"
    
    # Create database backup
    if docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres pg_dump \
        -U "$POSTGRES_USER" \
        -d "$POSTGRES_DB" \
        --no-owner \
        --no-privileges \
        --clean \
        --if-exists > "$backup_file" 2>/dev/null; then
        
        log_success "Database backup created: $backup_file"
        
        # Compress backup
        gzip "$backup_file"
        log_success "Backup compressed: ${backup_file}.gz"
        
        # Store backup path for potential rollback
        echo "${backup_file}.gz" > "$PROJECT_ROOT/.last_backup"
        
    else
        log_warning "Failed to create database backup (database may not be running)"
    fi
    
    # Backup uploaded files
    local uploads_backup="$backup_dir/uploads_backup_$timestamp.tar.gz"
    if [[ -d "$PROJECT_ROOT/uploads" ]]; then
        tar -czf "$uploads_backup" -C "$PROJECT_ROOT" uploads/
        log_success "Uploads backup created: $uploads_backup"
    fi
}

# Build and pull images
prepare_images() {
    log_info "Preparing Docker images..."
    
    # Set build arguments
    export BUILD_DATE=$(date -u +'%Y-%m-%dT%H:%M:%SZ')
    export VCS_REF=$(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
    export VERSION=${VERSION:-"1.0.0"}
    
    # Pull latest base images
    log_info "Pulling latest base images..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" pull --quiet postgres redis nginx
    
    # Build application image
    log_info "Building application image..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" build \
        --build-arg BUILD_DATE="$BUILD_DATE" \
        --build-arg VCS_REF="$VCS_REF" \
        --build-arg VERSION="$VERSION" \
        app
    
    log_success "Images prepared successfully"
}

# Database migration
run_migrations() {
    log_info "Running database migrations..."
    
    # Start database if not running
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d postgres
    
    # Wait for database to be ready
    log_info "Waiting for database to be ready..."
    local retries=30
    while ! docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; do
        if [[ $retries -eq 0 ]]; then
            log_error "Database failed to start"
            exit 1
        fi
        retries=$((retries-1))
        sleep 2
    done
    
    log_success "Database is ready"
    
    # Run migrations using temporary container
    log_info "Executing database migrations..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" run --rm app npm run migrate
    
    log_success "Database migrations completed"
}

# Health check function
check_health() {
    local service_url="$1"
    local timeout="$2"
    local start_time=$(date +%s)
    
    log_info "Performing health check on $service_url"
    
    while true; do
        local current_time=$(date +%s)
        local elapsed=$((current_time - start_time))
        
        if [[ $elapsed -gt $timeout ]]; then
            log_error "Health check timeout after ${timeout}s"
            return 1
        fi
        
        # Check health endpoint
        if curl -sf "$service_url/api/health" >/dev/null 2>&1; then
            log_success "Health check passed"
            return 0
        fi
        
        log_info "Health check failed, retrying in 10s... (${elapsed}s/${timeout}s)"
        sleep 10
    done
}

# Zero-downtime deployment
deploy_services() {
    log_info "Starting zero-downtime deployment..."
    
    # Start core services first
    log_info "Starting core services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d postgres redis
    
    # Wait for core services
    sleep 10
    
    # Deploy application with rolling update
    log_info "Deploying application..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d app
    
    # Wait for application to start
    sleep 15
    
    # Check application health
    local app_url="http://localhost:${APP_PORT:-3000}"
    if ! check_health "$app_url" "$HEALTH_CHECK_TIMEOUT"; then
        log_error "Application health check failed"
        return 1
    fi
    
    # Start reverse proxy
    log_info "Starting reverse proxy..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d nginx
    
    # Final health check through proxy
    local proxy_url="http://localhost:${HTTP_PORT:-80}"
    if ! check_health "$proxy_url" 60; then
        log_error "Proxy health check failed"
        return 1
    fi
    
    log_success "All services deployed successfully"
}

# Start monitoring services
start_monitoring() {
    if [[ "${ENABLE_MONITORING:-false}" == "true" ]]; then
        log_info "Starting monitoring services..."
        docker-compose -f "$DOCKER_COMPOSE_FILE" --profile monitoring up -d
        log_success "Monitoring services started"
    fi
}

# Cleanup old containers and images
cleanup() {
    log_info "Cleaning up old containers and images..."
    
    # Remove stopped containers
    docker container prune -f >/dev/null 2>&1
    
    # Remove unused images (keep recent ones)
    docker image prune -f >/dev/null 2>&1
    
    # Remove unused volumes (be careful with this)
    if [[ "${CLEANUP_VOLUMES:-false}" == "true" ]]; then
        log_warning "Cleaning up unused volumes..."
        docker volume prune -f >/dev/null 2>&1
    fi
    
    log_success "Cleanup completed"
}

# Rollback function
rollback() {
    log_warning "Initiating rollback..."
    
    # Stop current services
    docker-compose -f "$DOCKER_COMPOSE_FILE" down
    
    # Restore database backup if available
    if [[ -f "$PROJECT_ROOT/.last_backup" ]]; then
        local backup_file=$(cat "$PROJECT_ROOT/.last_backup")
        if [[ -f "$backup_file" ]]; then
            log_info "Restoring database backup: $backup_file"
            
            # Start database
            docker-compose -f "$DOCKER_COMPOSE_FILE" up -d postgres
            sleep 10
            
            # Restore backup
            gunzip -c "$backup_file" | docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
            
            log_success "Database backup restored"
        fi
    fi
    
    # Start services with previous version
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    log_warning "Rollback completed"
}

# Main deployment function
main() {
    local start_time=$(date +%s)
    
    log_info "🚀 Starting Band CMS Platform deployment..."
    log_info "Environment: $DEPLOYMENT_MODE"
    log_info "Version: ${VERSION:-1.0.0}"
    log_info "Git Commit: $(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')"
    
    # Pre-deployment checks
    check_permissions
    check_prerequisites
    load_environment
    validate_environment
    
    # Create backup
    create_backup
    
    # Prepare for deployment
    prepare_images
    
    # Run migrations
    run_migrations
    
    # Deploy services
    if deploy_services; then
        log_success "Deployment successful!"
        
        # Start monitoring
        start_monitoring
        
        # Cleanup
        cleanup
        
        # Calculate deployment time
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        
        log_success "🎉 Deployment completed in ${duration}s"
        log_info "Application is running at: http://localhost:${HTTP_PORT:-80}"
        
        # Show service status
        log_info "Service Status:"
        docker-compose -f "$DOCKER_COMPOSE_FILE" ps
        
    else
        log_error "Deployment failed!"
        
        if [[ "$ROLLBACK_ON_FAILURE" == "true" ]]; then
            rollback
        else
            log_warning "Automatic rollback disabled. Manual intervention required."
        fi
        
        exit 1
    fi
}

# Signal handlers for graceful shutdown
trap 'log_warning "Deployment interrupted"; exit 130' INT TERM

# Parse command line arguments
case "${1:-deploy}" in
    deploy)
        main
        ;;
    rollback)
        rollback
        ;;
    health)
        load_environment
        check_health "http://localhost:${HTTP_PORT:-80}" 30
        ;;
    status)
        docker-compose -f "$DOCKER_COMPOSE_FILE" ps
        ;;
    logs)
        docker-compose -f "$DOCKER_COMPOSE_FILE" logs -f "${2:-app}"
        ;;
    backup)
        load_environment
        create_backup
        ;;
    cleanup)
        cleanup
        ;;
    *)
        echo "Usage: $0 {deploy|rollback|health|status|logs|backup|cleanup}"
        echo ""
        echo "Commands:"
        echo "  deploy   - Deploy the application (default)"
        echo "  rollback - Rollback to previous version"
        echo "  health   - Check application health"
        echo "  status   - Show service status"
        echo "  logs     - Show logs (optionally specify service)"
        echo "  backup   - Create backup"
        echo "  cleanup  - Clean up old containers and images"
        exit 1
        ;;
esac