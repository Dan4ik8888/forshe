#!/bin/bash
# Deployment script for Romantic Date Invitation System
# Run on Ubuntu VM as root or with sudo

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="romantic-date"
APP_DIR="/opt/${APP_NAME}"
REPO_URL="https://github.com/your-username/romantic-date.git"
BRANCH="main"
DOMAIN="your-domain.com"
EMAIL="admin@${DOMAIN}"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        log_error "This script must be run as root or with sudo"
        exit 1
    fi
}

install_dependencies() {
    log_info "Installing system dependencies..."

    apt-get update
    apt-get install -y \
        curl \
        wget \
        git \
        docker.io \
        docker-compose \
        nginx \
        certbot \
        python3-certbot-nginx \
        ufw \
        fail2ban \
        htop \
        vim \
        unzip \
        jq

    # Start and enable Docker
    systemctl enable docker
    systemctl start docker

    # Add current user to docker group
    usermod -aG docker $SUDO_USER || true

    log_success "Dependencies installed"
}

setup_firewall() {
    log_info "Configuring firewall..."

    ufw --force enable
    ufw default deny incoming
    ufw default allow outgoing
    ufw allow ssh
    ufw allow 80/tcp
    ufw allow 443/tcp

    log_success "Firewall configured"
}

setup_fail2ban() {
    log_info "Configuring fail2ban..."

    cat > /etc/fail2ban/jail.local << EOF
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
port = http,https
logpath = /var/log/nginx/error.log

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10
EOF

    systemctl enable fail2ban
    systemctl restart fail2ban

    log_success "fail2ban configured"
}

clone_repository() {
    log_info "Cloning repository..."

    if [[ -d "${APP_DIR}" ]]; then
        log_warning "Directory ${APP_DIR} exists, pulling latest changes..."
        cd "${APP_DIR}"
        git fetch origin
        git reset --hard origin/${BRANCH}
    else
        git clone -b ${BRANCH} ${REPO_URL} ${APP_DIR}
        cd ${APP_DIR}
    fi

    log_success "Repository ready"
}

setup_environment() {
    log_info "Setting up environment variables..."

    cat > ${APP_DIR}/.env << EOF
# Server
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://${DOMAIN}

# VAPID Keys for Push Notifications
# Generate with: node -e "console.log(require('web-push').generateVAPIDKeys())"
VAPID_PUBLIC_KEY=your_vapid_public_key_here
VAPID_PRIVATE_KEY=your_vapid_private_key_here

# Database
DATA_DIR=./data

# Security - CHANGE THESE IN PRODUCTION!
JWT_SECRET=$(openssl rand -hex 32)
SESSION_SECRET=$(openssl rand -hex 32)

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
EOF

    chmod 600 ${APP_DIR}/.env
    chown -R $SUDO_USER:$SUDO_USER ${APP_DIR}

    log_warning "Please edit ${APP_DIR}/.env and add your VAPID keys!"
    log_warning "Generate with: node -e \"console.log(require('web-push').generateVAPIDKeys())\""

    log_success "Environment file created"
}

setup_ssl() {
    log_info "Setting up SSL with Let's Encrypt..."

    # Stop nginx if running
    systemctl stop nginx || true

    # Get certificate
    certbot certonly --standalone \
        --non-interactive \
        --agree-tos \
        --email ${EMAIL} \
        -d ${DOMAIN} \
        -d www.${DOMAIN}

    # Setup auto-renewal
    cat > /etc/cron.d/certbot-renew << EOF
0 12 * * * root certbot renew --quiet --post-hook "systemctl reload nginx"
EOF

    log_success "SSL certificates obtained"
}

configure_nginx() {
    log_info "Configuring nginx..."

    # Copy nginx config
    cp ${APP_DIR}/deployment/nginx.conf /etc/nginx/sites-available/${APP_NAME}

    # Replace domain placeholder
    sed -i "s/your-domain.com/${DOMAIN}/g" /etc/nginx/sites-available/${APP_NAME}

    # Enable site
    ln -sf /etc/nginx/sites-available/${APP_NAME} /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default

    # Test config
    nginx -t

    # Create SSL directory for docker
    mkdir -p /etc/nginx/ssl
    cp /etc/letsencrypt/live/${DOMAIN}/fullchain.pem /etc/nginx/ssl/
    cp /etc/letsencrypt/live/${DOMAIN}/privkey.pem /etc/nginx/ssl/
    chmod 644 /etc/nginx/ssl/*

    log_success "Nginx configured"
}

deploy_application() {
    log_info "Deploying application..."

    cd ${APP_DIR}

    # Build and start containers
    docker compose -f deployment/docker-compose.yml build --no-cache
    docker compose -f deployment/docker-compose.yml up -d

    # Wait for services to be healthy
    log_info "Waiting for services to start..."
    sleep 15

    # Check health
    for i in {1..10}; do
        if curl -f http://localhost/api/health > /dev/null 2>&1; then
            log_success "Backend is healthy"
            break
        fi
        sleep 3
    done

    if curl -f http://localhost/health > /dev/null 2>&1; then
        log_success "Frontend is healthy"
    fi

    log_success "Application deployed"
}

setup_systemd() {
    log_info "Setting up systemd service..."

    cp ${APP_DIR}/deployment/romantic-date.service /etc/systemd/system/
    systemctl daemon-reload
    systemctl enable romantic-date
    systemctl start romantic-date

    log_success "Systemd service configured"
}

setup_monitoring() {
    log_info "Setting up basic monitoring..."

    # Create log rotation
    cat > /etc/logrotate.d/${APP_NAME} << EOF
/opt/${APP_NAME}/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 644 root root
    sharedscripts
    postrotate
        docker compose -f /opt/${APP_NAME}/deployment/docker-compose.yml restart frontend backend > /dev/null 2>&1 || true
    endscript
}
EOF

    # Create backup script
    cat > /usr/local/bin/backup-${APP_NAME} << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups/romantic-date"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p ${BACKUP_DIR}

# Backup data
docker compose -f /opt/romantic-date/deployment/docker-compose.yml exec -T backend tar czf - /app/data > ${BACKUP_DIR}/data_${DATE}.tar.gz

# Keep last 30 days
find ${BACKUP_DIR} -name "data_*.tar.gz" -mtime +30 -delete

echo "Backup completed: ${BACKUP_DIR}/data_${DATE}.tar.gz"
EOF

    chmod +x /usr/local/bin/backup-${APP_NAME}

    # Add daily backup cron
    cat > /etc/cron.d/backup-${APP_NAME} << EOF
0 3 * * * root /usr/local/bin/backup-${APP_NAME} >> /var/log/backup-${APP_NAME}.log 2>&1
EOF

    log_success "Monitoring and backups configured"
}

print_summary() {
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  Deployment Complete! 🎉${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo -e "Your Romantic Date Invitation System is now running at:"
    echo -e "  ${BLUE}https://${DOMAIN}${NC}"
    echo ""
    echo -e "Important next steps:"
    echo -e "  1. Edit ${APP_DIR}/.env and add your VAPID keys"
    echo -e "  2. Restart the service: ${YELLOW}systemctl restart romantic-date${NC}"
    echo -e "  3. Test the invitation flow"
    echo ""
    echo -e "Useful commands:"
    echo -e "  View logs:     ${YELLOW}docker compose -f ${APP_DIR}/deployment/docker-compose.yml logs -f${NC}"
    echo -e "  Restart:       ${YELLOW}systemctl restart romantic-date${NC}"
    echo -e "  Status:        ${YELLOW}systemctl status romantic-date${NC}"
    echo -e "  Backup:        ${YELLOW}/usr/local/bin/backup-${APP_NAME}${NC}"
    echo -e "  Update:        ${YELLOW}cd ${APP_DIR} && git pull && docker compose -f deployment/docker-compose.yml up -d --build${NC}"
    echo ""
}

# Main execution
main() {
    echo -e "${BLUE}"
    echo "╔══════════════════════════════════════╗"
    echo "║  Romantic Date Invitation System     ║"
    echo "║  Ubuntu Deployment Script            ║"
    echo "╚══════════════════════════════════════╝"
    echo -e "${NC}"

    check_root
    install_dependencies
    setup_firewall
    setup_fail2ban
    clone_repository
    setup_environment
    setup_ssl
    configure_nginx
    deploy_application
    setup_systemd
    setup_monitoring
    print_summary
}

# Run main
main "$@"