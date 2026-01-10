# Rymon Auto Sales - AWS Lightsail Deployment Guide

This guide explains how to deploy the Rymon Auto Sales inventory website to AWS Lightsail.

## Prerequisites

1. AWS Account with Lightsail access
2. AWS S3 bucket for image storage
3. PostgreSQL database (can use Lightsail Database or RDS)

## Environment Variables

Set these environment variables in your Lightsail instance:

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@host:5432/database` |
| `ADMIN_PASSWORD` | Password for admin login | `your-secure-password` |
| `SESSION_SECRET` | Secret for session encryption (32+ characters) | `a-long-random-string-at-least-32-chars` |
| `AWS_ACCESS_KEY_ID` | AWS access key for S3 | `AKIAIOSFODNN7EXAMPLE` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for S3 | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` |
| `AWS_S3_BUCKET` | S3 bucket name for images | `rymon-auto-sales-images` |
| `AWS_REGION` | AWS region for S3 | `us-east-1` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ADMIN_EMAIL` | Admin email (for display) | `admin@rymonautosales.com` |
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `5000` |

## AWS S3 Setup

1. Create an S3 bucket in AWS Console
2. Enable CORS on the bucket with this configuration:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

3. Create an IAM user with S3 access and get the access keys

## PostgreSQL Setup

### Option A: Lightsail Database
1. Create a PostgreSQL database in Lightsail
2. Get the connection details from the Lightsail console
3. Format the DATABASE_URL: `postgresql://username:password@endpoint:port/dbname`

### Option B: AWS RDS
1. Create an RDS PostgreSQL instance
2. Configure security groups to allow access from Lightsail
3. Use the RDS endpoint in DATABASE_URL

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
export DATABASE_URL="postgresql://..."
export ADMIN_PASSWORD="your-secure-password"
export SESSION_SECRET="your-32-char-secret"
export AWS_ACCESS_KEY_ID="..."
export AWS_SECRET_ACCESS_KEY="..."
export AWS_S3_BUCKET="your-bucket-name"
export AWS_REGION="us-east-1"
export NODE_ENV="production"
```

### 4. Run Database Migrations
```bash
npm run db:push
```

### 5. Build and Start
```bash
# Build the application
npm run build

# Start with PM2 (recommended for production)
npm install -g pm2
pm2 start dist/server/index.js --name rymon-auto-sales
pm2 save
pm2 startup
```

### 6. Configure Networking
- Open port 5000 in Lightsail networking settings
- Or set up a load balancer/nginx proxy for port 80/443

## Admin Access

Once deployed:
1. Visit your Lightsail public IP or domain
2. Click "Admin Login" in the navigation
3. Enter the password you set in `ADMIN_PASSWORD`
4. You can now add, edit, and manage inventory

## Image URL Handling

When images are uploaded to S3, the app stores a path like `/objects/uploads/{uuid}` in the database. The server proxies these requests to S3, so images are served through your app's domain.

This means:
- Database stores: `/objects/uploads/abc123`
- Browser requests: `https://your-domain.com/objects/uploads/abc123`
- Server fetches from S3 and returns the image

This approach keeps URLs portable and doesn't expose your S3 bucket directly.

## Troubleshooting

### "Admin password not configured"
Set the `ADMIN_PASSWORD` environment variable.

### "Failed to generate upload URL"
Check your AWS credentials and S3 bucket configuration.

### Database connection errors
Verify `DATABASE_URL` is correct and the database is accessible from Lightsail.

### Session issues
Ensure `SESSION_SECRET` is set in production.
