# Production Deployment Guide (Hetzner Ubuntu)

This guide explains how to deploy the LMS application to a production Ubuntu server (e.g., Hetzner Cloud).

## Prerequisites

1.  **Ubuntu Server**: A fresh installation of Ubuntu 22.04 or 24.04.
2.  **Domain Name**: A domain name pointing to your server's IP address (A Record).
    -   `yourdomain.com` -> `Server IP`
    -   `www.yourdomain.com` -> `Server IP`
3.  **SSH Access**: You must be able to SSH into the server as `root`.

## Step-by-Step Deployment

### 1. Upload the Project
You can clone the repository directly on the server or use `scp` to upload files.
```bash
# Example using git
git clone <your-repo-url> /var/www/lms
cd /var/www/lms
```

### 2. Run the Setup Script
We have provided an automated script to handle installation and configuration.

1.  Make the script executable:
    ```bash
    chmod +x setup-production.sh
    ```

2.  Run the script:
    ```bash
    ./setup-production.sh
    ```

### 3. Configuration
During the script execution, it will create a `.env` file from `env.example`.
**You MUST edit this file** when prompted (or before running the script) to set:
-   `DOMAIN_NAME`: Your actual domain (e.g., `aryait.net`).
-   `EMAIL`: Your email for Let's Encrypt SSL notifications.
-   `DATABASE_PASSWORD` / `DATABASE_ROOT_PASSWORD`: Secure passwords.
-   `JWT_SECRET`: A long random string.
-   `MINIO_ROOT_PASSWORD`: Secure password for MinIO.

### 4. Verification
After the script completes:
-   Visit `https://yourdomain.com`.
-   The frontend should load.
-   API requests should go to `https://yourdomain.com/api`.
-   SSL should be valid.

## Troubleshooting

-   **Logs**: Check logs for any service:
    ```bash
    docker compose -f docker-compose.prod.yml logs -f nginx
    docker compose -f docker-compose.prod.yml logs -f backend
    ```

-   **Restarting**:
    ```bash
    docker compose -f docker-compose.prod.yml restart
    ```

-   **SSL Issues**:
    If SSL fails, check the `nginx` logs. Ensure your domain points to the server IP *before* running the script.

## Security Notes
-   Port 80 and 443 are exposed.
-   Database ports (3306), Redis (6379), and MinIO (9000/9001) are NOT exposed to the internet. They are only accessible within the Docker network.
-   To access MinIO Console (Port 9001), use SSH tunneling:
    ```bash
    ssh -L 9001:localhost:9001 user@your-server-ip
    ```
    Then visit `http://localhost:9001` on your local machine.

