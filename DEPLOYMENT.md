# Business Startup Hub - Deployment Guide

## 🚀 Production Deployment

This guide covers deploying the Business Startup Hub to production environments.

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 12+
- Domain name and SSL certificate
- Cloud hosting account (AWS, DigitalOcean, Vercel, etc.)

### Environment Setup

#### 1. Production Environment Variables

Create a `.env.production` file in the server directory:

```env
# Server Configuration
NODE_ENV=production
PORT=5000
HOST=0.0.0.0

# Database Configuration
DB_HOST=your-production-db-host
DB_PORT=5432
DB_NAME=business_startup_hub_prod
DB_USER=your-production-db-user
DB_PASSWORD=your-secure-production-password

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key
JWT_EXPIRES_IN=7d

# Email Configuration
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
FROM_EMAIL=noreply@yourdomain.com

# Payment Configuration
STRIPE_SECRET_KEY=sk_live_your_live_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_live_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_live_webhook_secret

# Paystack Configuration
PAYSTACK_SECRET_KEY=sk_live_your_live_paystack_secret_key
PAYSTACK_PUBLIC_KEY=pk_live_your_live_paystack_public_key
PAYSTACK_WEBHOOK_SECRET=your_live_paystack_webhook_secret

# Social Login Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret

# File Upload Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### 2. Frontend Environment Variables

Create a `.env.production` file in the client directory:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_live_stripe_publishable_key
VITE_PAYSTACK_PUBLIC_KEY=pk_live_your_live_paystack_public_key
VITE_GOOGLE_CLIENT_ID=your-google-client-id
VITE_FACEBOOK_APP_ID=your-facebook-app-id
```

### Database Setup

#### 1. Create Production Database

```bash
# Connect to PostgreSQL
psql -U postgres -h your-production-host

# Create database
CREATE DATABASE business_startup_hub_prod;

# Create user
CREATE USER your_prod_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE business_startup_hub_prod TO your_prod_user;
```

#### 2. Run Migrations

```bash
cd server
NODE_ENV=production npm run migrate
NODE_ENV=production npm run seed
```

### Deployment Options

#### Option 1: AWS EC2 + RDS

1. **Launch EC2 Instance**
   - Choose Ubuntu 20.04 LTS
   - Instance type: t3.medium or larger
   - Security groups: Allow HTTP (80), HTTPS (443), SSH (22)

2. **Setup RDS PostgreSQL**
   - Engine: PostgreSQL 13+
   - Instance class: db.t3.micro or larger
   - Enable encryption at rest
   - Configure VPC security groups

3. **Deploy Application**
   ```bash
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2
   sudo npm install -g pm2

   # Clone repository
   git clone https://github.com/yourusername/business-startup-hub.git
   cd business-startup-hub

   # Install dependencies
   npm run install-all

   # Build frontend
   cd client
   npm run build
   cd ..

   # Start application
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

4. **Setup Nginx**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;
       return 301 https://$server_name$request_uri;
   }

   server {
       listen 443 ssl http2;
       server_name yourdomain.com www.yourdomain.com;

       ssl_certificate /path/to/your/certificate.crt;
       ssl_certificate_key /path/to/your/private.key;

       # Frontend
       location / {
           root /path/to/business-startup-hub/client/dist;
           try_files $uri $uri/ /index.html;
       }

       # Backend API
       location /api {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

#### Option 2: Vercel + Railway

1. **Deploy Frontend to Vercel**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Deploy
   cd client
   vercel --prod
   ```

2. **Deploy Backend to Railway**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli

   # Deploy
   cd server
   railway login
   railway init
   railway up
   ```

#### Option 3: Docker Deployment

1. **Create Dockerfile for Backend**
   ```dockerfile
   FROM node:18-alpine

   WORKDIR /app

   COPY server/package*.json ./
   RUN npm ci --only=production

   COPY server/ ./

   EXPOSE 5000

   CMD ["npm", "start"]
   ```

2. **Create Dockerfile for Frontend**
   ```dockerfile
   FROM node:18-alpine as build

   WORKDIR /app

   COPY client/package*.json ./
   RUN npm ci

   COPY client/ ./
   RUN npm run build

   FROM nginx:alpine
   COPY --from=build /app/dist /usr/share/nginx/html
   COPY nginx.conf /etc/nginx/nginx.conf

   EXPOSE 80

   CMD ["nginx", "-g", "daemon off;"]
   ```

3. **Create docker-compose.yml**
   ```yaml
   version: '3.8'

   services:
     db:
       image: postgres:13
       environment:
         POSTGRES_DB: business_startup_hub
         POSTGRES_USER: postgres
         POSTGRES_PASSWORD: password
       volumes:
         - postgres_data:/var/lib/postgresql/data
       ports:
         - "5432:5432"

     backend:
       build: ./server
       environment:
         NODE_ENV: production
         DB_HOST: db
         DB_PASSWORD: password
       depends_on:
         - db
       ports:
         - "5000:5000"

     frontend:
       build: ./client
       ports:
         - "80:80"
       depends_on:
         - backend

   volumes:
     postgres_data:
   ```

### SSL Certificate Setup

#### Using Let's Encrypt (Certbot)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Monitoring and Logging

#### 1. Setup PM2 Monitoring

```bash
# Install PM2 monitoring
pm2 install pm2-logrotate
pm2 install pm2-server-monit

# View logs
pm2 logs
pm2 monit
```

#### 2. Setup Application Monitoring

```bash
# Install monitoring tools
npm install -g clinic
npm install -g 0x

# Profile application
clinic doctor -- node server/index.js
```

### Security Checklist

- [ ] Change all default passwords
- [ ] Enable SSL/TLS encryption
- [ ] Configure firewall rules
- [ ] Set up regular backups
- [ ] Enable database encryption
- [ ] Configure rate limiting
- [ ] Set up monitoring and alerting
- [ ] Regular security updates
- [ ] Enable CORS properly
- [ ] Validate all inputs
- [ ] Use environment variables for secrets

### Backup Strategy

#### 1. Database Backups

```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h your-db-host -U your-user business_startup_hub_prod > backup_$DATE.sql

# Schedule with cron
0 2 * * * /path/to/backup-script.sh
```

#### 2. File Backups

```bash
# Backup uploaded files
rsync -av /path/to/uploads/ /backup/location/
```

### Performance Optimization

#### 1. Database Optimization

```sql
-- Add indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_business_ideas_category ON business_ideas(category);
CREATE INDEX idx_business_ideas_status ON business_ideas(status);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
```

#### 2. Application Optimization

```bash
# Enable gzip compression
npm install compression

# Use Redis for session storage
npm install redis connect-redis

# Enable clustering
pm2 start ecosystem.config.js -i max
```

### Troubleshooting

#### Common Issues

1. **Database Connection Issues**
   - Check connection string
   - Verify database credentials
   - Ensure database is running

2. **Payment Gateway Issues**
   - Verify API keys
   - Check webhook endpoints
   - Test with sandbox mode first

3. **File Upload Issues**
   - Check Cloudinary configuration
   - Verify file size limits
   - Check CORS settings

#### Logs Location

- Application logs: `pm2 logs`
- Nginx logs: `/var/log/nginx/`
- System logs: `/var/log/syslog`

### Maintenance

#### Regular Tasks

- [ ] Monitor application performance
- [ ] Check error logs daily
- [ ] Update dependencies monthly
- [ ] Backup database weekly
- [ ] Review security logs
- [ ] Update SSL certificates
- [ ] Monitor disk space
- [ ] Check for security updates

### Support

For deployment issues or questions:

- Check the logs first
- Review this documentation
- Check GitHub issues
- Contact support team

---

## 🎉 Congratulations!

Your Business Startup Hub is now deployed and ready for production use!
