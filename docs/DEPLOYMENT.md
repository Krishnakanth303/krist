# Military Asset Management System - Deployment Guide

## Deployment Checklist

### Pre-Deployment

- [ ] Run tests: `npm test`
- [ ] Type check: `npm run typecheck`
- [ ] Lint code: `npm run lint`
- [ ] Update version in package.json
- [ ] Create release notes
- [ ] Backup production database
- [ ] Test on staging environment

### Environment Setup

1. **Database Setup**
   ```bash
   # Create database
   createdb military_asset_db
   
   # Run migrations
   npm run prisma:migrate
   
   # Seed test data (staging only)
   npm run prisma:seed
   ```

2. **Environment Variables**
   ```bash
   cp .env.production.example .env.production
   # Edit with actual values
   ```

3. **Install Dependencies**
   ```bash
   npm install --production
   ```

## Local Development Deployment

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Steps

1. **Clone Repository**
   ```bash
   git clone https://github.com/Krishnakanth303/krist.git
   cd krist
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Update .env with local database credentials
   ```

3. **Database Setup**
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. **Start Backend**
   ```bash
   npm run dev
   # Backend running on http://localhost:3001
   ```

5. **Frontend Setup** (in new terminal)
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm start
   # Frontend running on http://localhost:3000
   ```

## Docker Deployment

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# Run migrations
docker-compose exec backend npm run prisma:migrate

# Seed database
docker-compose exec backend npm run prisma:seed

# Stop services
docker-compose down
```

**docker-compose.yml** (to be created):
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: military_asset_db
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - '3001:3001'
    environment:
      DATABASE_URL: postgresql://postgres:password@postgres:5432/military_asset_db
      NODE_ENV: development
      JWT_SECRET: dev-secret-key
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - '3000:3000'
    environment:
      REACT_APP_API_BASE_URL: http://localhost:3001/api
    depends_on:
      - backend

volumes:
  postgres_data:
```

## Cloud Deployment

### AWS Deployment

#### RDS for PostgreSQL

1. Create RDS instance
   - Engine: PostgreSQL 14+
   - Instance class: db.t3.micro (development) or db.t3.small (production)
   - Storage: 20GB (scalable)
   - Multi-AZ: Yes (production only)
   - Backup retention: 7 days

2. Update security group
   ```
   Inbound: PostgreSQL (5432) from EC2 security group
   Outbound: All traffic
   ```

#### EC2 for Backend

1. Launch EC2 instance
   - AMI: Ubuntu Server 22.04 LTS
   - Instance type: t3.micro (development) or t3.small (production)
   - Storage: 30GB
   - Security group: Allow 3001, 22 (SSH), 443 (HTTPS)

2. SSH into instance
   ```bash
   ssh -i key.pem ubuntu@ec2-instance-ip
   ```

3. Install dependencies
   ```bash
   sudo apt update
   sudo apt install nodejs npm git
   ```

4. Clone and deploy
   ```bash
   git clone https://github.com/Krishnakanth303/krist.git
   cd krist/backend
   npm install
   npm run build
   ```

5. Setup environment
   ```bash
   nano .env
   # Add RDS database URL and other configs
   ```

6. Use PM2 for process management
   ```bash
   npm install -g pm2
   pm2 start dist/index.js --name military-asset-api
   pm2 startup
   pm2 save
   ```

#### CloudFront for Frontend

1. Build frontend
   ```bash
   cd frontend
   npm run build
   ```

2. Upload to S3
   ```bash
   aws s3 sync build/ s3://military-asset-bucket/
   ```

3. Create CloudFront distribution
   - Origin: S3 bucket
   - Behaviors: Cache images (1 year), HTML (1 hour)
   - SSL/TLS: Use ACM certificate

4. Setup Route 53 DNS
   - Add CNAME record pointing to CloudFront

### Azure Deployment

#### App Service for Backend

1. Create App Service
   - Runtime: Node.js 18
   - OS: Linux
   - Plan: B1 (development) or S1 (production)

2. Configure application settings
   ```
   DATABASE_URL = postgresql://user:pass@server:5432/db
   NODE_ENV = production
   JWT_SECRET = your-secret
   ```

3. Deploy via Git
   ```bash
   git remote add azure <app-service-git-url>
   git push azure main
   ```

#### Database for PostgreSQL

1. Create server
   - Server name: military-asset-db
   - Admin username: dbadmin
   - Pricing: Basic B1
   - Storage: 50GB

2. Configure firewall
   - Allow Azure services: Yes
   - Add client IP: Yes

3. Create database
   ```
   Database name: military_asset_db
   Charset: UTF8
   Collation: en_US.utf8
   ```

#### Static Web Apps for Frontend

1. Create Static Web App
2. Connect GitHub repository
3. Configure build settings
   ```
   App location: frontend
   Build command: npm run build
   App artifact location: build
   ```

## Production Checklist

### Security

- [ ] HTTPS enabled with valid SSL certificate
- [ ] All environment variables set securely
- [ ] Database backups configured
- [ ] WAL (Write-Ahead Logging) enabled
- [ ] Connection pooling configured (PgBouncer)
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] JWT secrets are strong (min 32 chars)
- [ ] Passwords hashed with bcrypt
- [ ] SQL injection prevention (using Prisma ORM)
- [ ] XSS protection enabled

### Performance

- [ ] Database indexes created
- [ ] Query optimization done
- [ ] Caching layer (Redis) configured
- [ ] CDN configured for static assets
- [ ] Gzip compression enabled
- [ ] Bundle size optimized
- [ ] Lazy loading implemented
- [ ] Database connection pooling configured

### Monitoring

- [ ] Application logging configured
- [ ] Error tracking (Sentry) setup
- [ ] Performance monitoring (New Relic) setup
- [ ] Database monitoring enabled
- [ ] Uptime monitoring configured
- [ ] Alerts configured
- [ ] Log aggregation (ELK stack) setup

### Compliance

- [ ] Audit logging enabled
- [ ] Data encryption at rest
- [ ] Data encryption in transit (TLS)
- [ ] GDPR compliance reviewed
- [ ] Backup retention policy implemented
- [ ] Disaster recovery plan documented
- [ ] Access logs maintained

## Scaling Strategy

### Horizontal Scaling

1. **Load Balancing**
   - Use AWS ALB or Azure Load Balancer
   - Route traffic across multiple EC2/App Service instances
   - Health check every 30 seconds

2. **Auto Scaling Group**
   ```
   Min instances: 2
   Max instances: 10
   Target CPU: 70%
   Scale up: +1 instance
   Scale down: -1 instance
   ```

3. **Database Scaling**
   - Read replicas for reporting
   - Partitioning large tables (by base_id)
   - Archive old audit logs

### Vertical Scaling

- Increase EC2/App Service instance size
- Increase database storage
- Increase RAM for connection pooling

## Rollback Procedure

1. **Database Rollback**
   ```bash
   npm run prisma:migrate:resolve --name migration_name
   npm run prisma:migrate down
   ```

2. **Application Rollback**
   ```bash
   git revert <commit-hash>
   npm run build
   npm run deploy
   ```

3. **Verification**
   - Check API health endpoint
   - Verify database connections
   - Test critical user flows

## Maintenance Tasks

### Daily
- Monitor logs for errors
- Check system health
- Verify backups

### Weekly
- Review performance metrics
- Update dependencies (security patches)
- Check disk space

### Monthly
- Full database backup test
- Disaster recovery drill
- Security audit
- Performance optimization

### Quarterly
- Major version updates
- Capacity planning
- Cost optimization
- Compliance audit

---

**Last Updated**: January 2026
