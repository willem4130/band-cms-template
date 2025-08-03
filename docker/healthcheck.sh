#!/bin/sh
# Health check script for Band CMS Platform Docker container

set -e

# Configuration
HOST=${HOSTNAME:-"0.0.0.0"}
PORT=${PORT:-3000}
HEALTH_ENDPOINT="/api/health"
TIMEOUT=10

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

# Health check function
check_health() {
    local url="http://${HOST}:${PORT}${HEALTH_ENDPOINT}"
    
    log "Performing health check on ${url}"
    
    # Use wget if available, curl as fallback
    if command -v wget >/dev/null 2>&1; then
        response=$(wget --quiet --timeout=${TIMEOUT} --tries=1 --spider --server-response "${url}" 2>&1 | grep "HTTP/" | tail -1 | awk '{print $2}')
    elif command -v curl >/dev/null 2>&1; then
        response=$(curl --silent --fail --max-time ${TIMEOUT} --write-out "%{http_code}" --output /dev/null "${url}" 2>/dev/null || echo "000")
    else
        log "${RED}ERROR: Neither wget nor curl is available${NC}"
        exit 1
    fi
    
    # Check response code
    case $response in
        200)
            log "${GREEN}Health check passed: HTTP ${response}${NC}"
            return 0
            ;;
        404)
            log "${YELLOW}Health endpoint not found: HTTP ${response}${NC}"
            log "Falling back to basic connectivity test..."
            return check_basic_connectivity
            ;;
        *)
            log "${RED}Health check failed: HTTP ${response}${NC}"
            return 1
            ;;
    esac
}

# Basic connectivity check as fallback
check_basic_connectivity() {
    local url="http://${HOST}:${PORT}/"
    
    log "Performing basic connectivity check on ${url}"
    
    if command -v wget >/dev/null 2>&1; then
        if wget --quiet --timeout="${TIMEOUT}" --tries=1 --spider "${url}" >/dev/null 2>&1; then
            log "${GREEN}Basic connectivity check passed${NC}"
            return 0
        fi
    elif command -v curl >/dev/null 2>&1; then
        if curl --silent --fail --max-time "${TIMEOUT}" "${url}" >/dev/null 2>&1; then
            log "${GREEN}Basic connectivity check passed${NC}"
            return 0
        fi
    fi
    
    log "${RED}Basic connectivity check failed${NC}"
    return 1
}

# Database connectivity check (if enabled)
check_database() {
    if [ "${CHECK_DATABASE:-false}" = "true" ] && [ -n "${DATABASE_URL}" ]; then
        log "Checking database connectivity..."
        
        # Use npx to run Prisma db command
        if npx prisma db ping --schema=/app/prisma/schema.prisma >/dev/null 2>&1; then
            log "${GREEN}Database connectivity check passed${NC}"
            return 0
        else
            log "${RED}Database connectivity check failed${NC}"
            return 1
        fi
    fi
    
    return 0
}

# Memory usage check
check_memory() {
    if [ "${CHECK_MEMORY:-false}" = "true" ]; then
        local memory_threshold="${MEMORY_THRESHOLD:-90}"
        local memory_usage
        
        # Get memory usage percentage
        memory_usage=$(awk '/MemAvailable/ {available=$2} /MemTotal/ {total=$2} END {print int((total-available)/total*100)}' /proc/meminfo 2>/dev/null || echo "0")
        
        if [ "$memory_usage" -gt "$memory_threshold" ]; then
            log "${YELLOW}High memory usage: ${memory_usage}%${NC}"
            return 1
        else
            log "${GREEN}Memory usage OK: ${memory_usage}%${NC}"
            return 0
        fi
    fi
    
    return 0
}

# Disk space check
check_disk() {
    if [ "${CHECK_DISK:-false}" = "true" ]; then
        local disk_threshold="${DISK_THRESHOLD:-90}"
        local disk_usage
        
        # Get disk usage percentage for root filesystem
        disk_usage=$(df / | awk 'NR==2 {print int($3/$2*100)}' 2>/dev/null || echo "0")
        
        if [ "$disk_usage" -gt "$disk_threshold" ]; then
            log "${YELLOW}High disk usage: ${disk_usage}%${NC}"
            return 1
        else
            log "${GREEN}Disk usage OK: ${disk_usage}%${NC}"
            return 0
        fi
    fi
    
    return 0
}

# Process check
check_processes() {
    if [ "${CHECK_PROCESSES:-false}" = "true" ]; then
        # Check if Node.js process is running
        if ! pgrep -f "node" >/dev/null 2>&1; then
            log "${RED}Node.js process not found${NC}"
            return 1
        else
            log "${GREEN}Node.js process running${NC}"
            return 0
        fi
    fi
    
    return 0
}

# File system permissions check
check_permissions() {
    if [ "${CHECK_PERMISSIONS:-false}" = "true" ]; then
        # Check if we can write to uploads directory
        if [ -d "/app/uploads" ] && [ ! -w "/app/uploads" ]; then
            log "${RED}Uploads directory not writable${NC}"
            return 1
        fi
        
        # Check if we can write to logs directory
        if [ -d "/app/logs" ] && [ ! -w "/app/logs" ]; then
            log "${RED}Logs directory not writable${NC}"
            return 1
        fi
        
        log "${GREEN}File permissions OK${NC}"
        return 0
    fi
    
    return 0
}

# Main health check function
main() {
    local exit_code=0
    local checks_enabled=0
    
    log "Starting health check..."
    
    # Primary application health check
    if ! check_health; then
        exit_code=1
    fi
    checks_enabled=$((checks_enabled + 1))
    
    # Optional additional checks
    if ! check_database; then
        exit_code=1
    fi
    
    if ! check_memory; then
        exit_code=1
    fi
    
    if ! check_disk; then
        exit_code=1
    fi
    
    if ! check_processes; then
        exit_code=1
    fi
    
    if ! check_permissions; then
        exit_code=1
    fi
    
    # Summary
    if [ $exit_code -eq 0 ]; then
        log "${GREEN}All health checks passed${NC}"
    else
        log "${RED}One or more health checks failed${NC}"
    fi
    
    exit $exit_code
}

# Trap signals for graceful shutdown
trap 'log "Health check interrupted"; exit 1' INT TERM

# Run main function
main "$@"