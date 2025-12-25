#!/bin/bash

# Production Setup Script for LMS
# Run this script on your Ubuntu server to set up the environment.

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${GREEN}[INFO] $1${NC}"
}

log_warn() {
    echo -e "${YELLOW}[WARN] $1${NC}"
}

log_error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

check_root() {
    if [ "$EUID" -ne 0 ]; then
        log_error "Please run as root"
        exit 1
    fi
}

install_docker() {
    if command -v docker &> /dev/null; then
        log_info "Docker is already installed."
    else
        log_info "Installing Docker..."
        apt-get update
        apt-get install -y ca-certificates curl gnupg
        install -m 0755 -d /etc/apt/keyrings
        curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
        chmod a+r /etc/apt/keyrings/docker.gpg

        echo \
          "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
          "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
          tee /etc/apt/sources.list.d/docker.list > /dev/null

        apt-get update
        apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
        log_info "Docker installed successfully."
    fi
}

setup_firewall() {
    log_info "Configuring Firewall (UFW)..."
    ufw allow OpenSSH
    ufw allow 80
    ufw allow 443
    ufw --force enable
    log_info "Firewall configured."
}

setup_env() {
    if [ ! -f .env ]; then
        if [ -f env.example ]; then
            log_info "Creating .env from env.example..."
            cp env.example .env
            log_warn "Please update .env with your production credentials!"
            log_warn "The script will pause. Edit .env in another terminal or press Ctrl+C to stop and edit manually."
            read -p "Press Enter after you have edited .env..."
        else
            log_error "env.example not found! Please ensure you are in the project root."
            exit 1
        fi
    else
        log_info ".env file exists."
    fi
}

init_ssl() {
    log_info "Checking SSL configuration..."
    
    if [ ! -f .env ]; then
        log_error ".env file missing"
        exit 1
    fi

    # Load domain from .env
    export $(grep -v '^#' .env | xargs)

    if [ -z "$DOMAIN_NAME" ]; then
        log_error "DOMAIN_NAME is not set in .env"
        exit 1
    fi

    if [ -z "$EMAIL" ]; then
        log_error "EMAIL is not set in .env"
        exit 1
    fi

    rsa_key_size=4096
    data_path="./certbot"
    
    if [ -d "$data_path/conf/live/$DOMAIN_NAME" ]; then
        log_info "Existing certificate found for $DOMAIN_NAME. Skipping initialization."
        return
    fi

    log_info "No certificate found for $DOMAIN_NAME. Initializing Let's Encrypt..."

    # Download recommended TLS parameters
    if [ ! -e "$data_path/conf/options-ssl-nginx.conf" ] || [ ! -e "$data_path/conf/ssl-dhparams.pem" ]; then
        log_info "Downloading recommended TLS parameters..."
        mkdir -p "$data_path/conf"
        curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf > "$data_path/conf/options-ssl-nginx.conf"
        curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem > "$data_path/conf/ssl-dhparams.pem"
    fi

    # Create dummy certificate
    log_info "Creating dummy certificate for $DOMAIN_NAME..."
    path="/etc/letsencrypt/live/$DOMAIN_NAME"
    mkdir -p "$data_path/conf/live/$DOMAIN_NAME"
    
    docker compose -f docker-compose.prod.yml run --rm --entrypoint "\
      openssl req -x509 -nodes -newkey rsa:$rsa_key_size -days 1\
        -keyout '$path/privkey.pem' \
        -out '$path/fullchain.pem' \
        -subj '/CN=localhost'" certbot

    log_info "Starting Nginx..."
    docker compose -f docker-compose.prod.yml up --force-recreate -d nginx
    
    log_info "Deleting dummy certificate..."
    docker compose -f docker-compose.prod.yml run --rm --entrypoint "\
      rm -Rf /etc/letsencrypt/live/$DOMAIN_NAME && \
      rm -Rf /etc/letsencrypt/archive/$DOMAIN_NAME && \
      rm -Rf /etc/letsencrypt/renewal/$DOMAIN_NAME.conf" certbot

    log_info "Requesting Let's Encrypt certificate..."
    
    # Enable staging mode if needed
    # staging_arg="--staging"
    staging_arg=""

    docker compose -f docker-compose.prod.yml run --rm --entrypoint "\
      certbot certonly --webroot -w /var/www/certbot \
        $staging_arg \
        --email $EMAIL \
        -d $DOMAIN_NAME -d www.$DOMAIN_NAME \
        --rsa-key-size $rsa_key_size \
        --agree-tos \
        --force-renewal \
        --non-interactive" certbot

    log_info "Reloading Nginx..."
    docker compose -f docker-compose.prod.yml exec nginx nginx -s reload
}

main() {
    check_root
    log_info "Starting Production Setup for LMS..."

    setup_firewall
    install_docker
    setup_env
    
    # Build images first
    log_info "Building Docker images (this may take a while)..."
    docker compose -f docker-compose.prod.yml build

    init_ssl

    log_info "Starting all services..."
    docker compose -f docker-compose.prod.yml up -d

    log_info "Deployment Complete!"
    log_info "Your application should be accessible at https://$DOMAIN_NAME"
    log_info "MinIO Console: https://$DOMAIN_NAME/storage (API) / Port forward 9001 if needed for console"
}

main

