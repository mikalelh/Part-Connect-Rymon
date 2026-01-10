# Rymon Auto Sales - AWS Lightsail Deployment Guide

This guide explains how to deploy the Rymon Auto Sales inventory website to AWS Lightsail. The app is fully portable with SQLite database and local file storage - no external services required.

## Features

- **SQLite Database** - Stores all data locally in a single file
- **Local File Uploads** - Images stored on the server's disk
- **Simple Admin Login** - Password-based authentication
- **No External Dependencies** - Works offline, no AWS/cloud services needed

## Prerequisites

1. AWS Lightsail instance (or any Linux server)
2. Node.js 20+

## Environment Variables

Set these environment variables on your server:

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `ADMIN_PASSWORD` | Password for admin login | `your-secure-password` |
| `SESSION_SECRET` | Secret for session encryption (32+ characters) | `a-long-random-string-at-least-32-chars` |
| `NODE_ENV` | Set to production | `production` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ADMIN_EMAIL` | Admin email (for display) | `admin@rymonautosales.com` |
| `DATA_DIR` | Directory for database and uploads | `./data` |
| `UPLOAD_DIR` | Directory for uploaded images | `./data/uploads` |
| `PORT` | Server port | `5000` |

## Data Storage

All data is stored locally:

- **Database**: `./data/rymon.db` (SQLite file)
- **Uploaded Images**: `./data/uploads/` directory

Make sure to **back up the `data` directory** regularly!

## Deployment Steps

### 1. Create Lightsail Instance
- Choose Node.js blueprint or Ubuntu
- Select instance size (at least 512MB RAM recommended)

### 2. Install Dependencies
```bash
# SSH into your instance
ssh -i your-key.pem ubuntu@your-lightsail-ip

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone or upload your project
git clone your-repo-url
cd your-project

# Install dependencies
npm install
```

### 3. Set Environment Variables
```bash
# Create .env file or set in system
export ADMIN_PASSWORD="your-secure-password"
export SESSION_SECRET="your-32-char-secret"
export NODE_ENV="production"
```

Or create a `.env` file:
```
ADMIN_PASSWORD=your-secure-password
SESSION_SECRET=your-32-char-secret
NODE_ENV=production
```

### 4. Build and Start
```bash
# Build the application
npm run build

# Create data directory
mkdir -p data/uploads

# Start with PM2 (recommended for production)
npm install -g pm2
pm2 start dist/server/index.js --name rymon-auto-sales
pm2 save
pm2 startup
```

### 5. Configure Networking
- Open port 5000 in Lightsail networking settings
- Or set up nginx proxy for port 80/443

## Nginx Configuration (Optional)

If you want to serve on port 80/443:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    client_max_body_size 10M;
}
```

## Admin Access

Once deployed:
1. Visit your Lightsail public IP or domain
2. Click "Admin Login" in the navigation
3. Enter the password you set in `ADMIN_PASSWORD`
4. You can now add, edit, and manage inventory

## Backups

Important files to back up:
- `data/rymon.db` - The entire database
- `data/uploads/` - All uploaded images

```bash
# Create a backup
tar -czvf backup-$(date +%Y%m%d).tar.gz data/
```

## Troubleshooting

### "Admin password not configured"
Set the `ADMIN_PASSWORD` environment variable.

### "Session secret required in production"
Set the `SESSION_SECRET` environment variable.

### Images not loading
Check that the `data/uploads` directory exists and has proper permissions:
```bash
mkdir -p data/uploads
chmod 755 data/uploads
```

### Database errors
The SQLite database is created automatically on first run in `data/rymon.db`.

## Moving to a New Server

To migrate to a new server:
1. Copy the entire `data/` directory to the new server
2. Install dependencies on the new server
3. Set environment variables
4. Start the application

All data will be preserved!
