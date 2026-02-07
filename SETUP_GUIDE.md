# Orkestri - Complete Setup Guide

## Quick Start (TL;DR)

```bash
# 1. Add to /etc/hosts
echo "127.0.0.1 orkestri.local api.orkestri.local" | sudo tee -a /etc/hosts

# 2. Navigate to project
cd orkestri

# 3. Run quick start script
./start.sh

# 4. Create admin user
docker exec -it orkestri-backend python -c "
from app.core.database import AsyncSessionLocal
from app.models import User
from app.core.security import get_password_hash
import asyncio

async def create_admin():
    async with AsyncSessionLocal() as db:
        admin = User(
            name='Platform Admin',
            email='admin@orkestri.local',
            password_hash=get_password_hash('admin123'),
            role='platform_admin',
            status='active'
        )
        db.add(admin)
        await db.commit()
        print('✓ Admin created!')

asyncio.run(create_admin())
"

# 5. Access application
# Open browser: http://orkestri.local
# Login: admin@orkestri.local / admin123
```

## Detailed Setup Instructions

### Prerequisites Verification

1. **Docker & Docker Compose**
```bash
docker --version
docker-compose --version
```

2. **MySQL Container**
```bash
docker ps | grep mysql
```
Expected output should show MySQL running.

3. **Traefik Network**
```bash
docker network ls | grep traefik-net
```

If network doesn't exist:
```bash
docker network create traefik-net
```

### Step-by-Step Installation

#### 1. Configure DNS Resolution

**Linux/Mac:**
```bash
sudo nano /etc/hosts
```

**Windows:**
Open `C:\Windows\System32\drivers\etc\hosts` as Administrator

Add these lines:
```
127.0.0.1 orkestri.local
127.0.0.1 api.orkestri.local
```

#### 2. Navigate to Project Directory

```bash
cd /path/to/orkestri
```

#### 3. Review Configuration (Optional)

Edit `docker-compose.yml` if you need custom settings:

```yaml
environment:
  - DB_HOST=mysql                    # Your MySQL container name
  - DB_PORT=3306                     # Your MySQL port
  - DB_USER=root                     # Your MySQL user
  - DB_PASSWORD=your-password        # Your MySQL password
  - DB_NAME=orkestri                 # Database name
  - SECRET_KEY=change-this-key       # IMPORTANT: Change in production
```

#### 4. Build Docker Images

```bash
docker-compose build --no-cache
```

This builds:
- **Backend**: FastAPI app with all dependencies
- **Frontend**: React app compiled and served by Nginx

Expected output:
```
Successfully built [image-id]
Successfully tagged orkestri-backend:latest
Successfully tagged orkestri-frontend:latest
```

#### 5. Start Services

```bash
docker-compose up -d
```

The `-d` flag runs containers in detached mode.

Verify containers are running:
```bash
docker-compose ps
```

Expected output:
```
NAME                    STATUS
orkestri-backend        Up
orkestri-frontend       Up
```

#### 6. Check Logs

**Backend logs:**
```bash
docker-compose logs -f orkestri-backend
```

Look for:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

**Frontend logs:**
```bash
docker-compose logs -f orkestri-frontend
```

#### 7. Verify Database Connection

```bash
docker exec -it orkestri-backend python -c "
from app.core.database import engine
import asyncio

async def test():
    async with engine.begin() as conn:
        print('✓ Database connected!')

asyncio.run(test())
"
```

#### 8. Check Database Tables

```bash
docker exec -it mysql mysql -uroot -ppassword -e "
USE orkestri;
SHOW TABLES;
"
```

You should see all tables:
- companies
- users
- clients
- budgets
- work_orders
- payments
- services
- portfolio
- subscriptions

#### 9. Create Platform Admin User

**Method 1: Using Python Script**
```bash
docker exec -it orkestri-backend python -c "
from app.core.database import AsyncSessionLocal
from app.models import User
from app.core.security import get_password_hash
import asyncio

async def create_admin():
    async with AsyncSessionLocal() as db:
        admin = User(
            name='Platform Admin',
            email='admin@orkestri.local',
            password_hash=get_password_hash('admin123'),
            role='platform_admin',
            status='active',
            company_id=None
        )
        db.add(admin)
        await db.commit()
        print('✓ Platform admin created successfully!')
        print('Email: admin@orkestri.local')
        print('Password: admin123')

asyncio.run(create_admin())
"
```

**Method 2: Using API**
```bash
curl -X POST http://api.orkestri.local/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Platform Admin",
    "email": "admin@orkestri.local",
    "password": "admin123",
    "role": "platform_admin"
  }'
```

#### 10. Test API Access

```bash
# Health check
curl http://api.orkestri.local/health

# Login test
curl -X POST http://api.orkestri.local/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@orkestri.local",
    "password": "admin123"
  }'
```

You should receive a JWT token in the response.

#### 11. Access Web Interface

Open your browser and navigate to:

**http://orkestri.local**

Login with:
- Email: `admin@orkestri.local`
- Password: `admin123`

### Creating Your First Company

1. Login as platform admin
2. Click "Add Company"
3. Fill in:
   - Company Name: "ABC Services"
   - Email: "contact@abc-services.com"
   - Phone: "+1234567890"
4. Click "Create Company"

### Creating Company Admin

1. Create a new user via API or add user registration to frontend
2. Assign role: `company_admin`
3. Link to company_id

Example:
```bash
curl -X POST http://api.orkestri.local/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@abc-services.com",
    "password": "secure123",
    "role": "company_admin",
    "company_id": 1
  }'
```

### Adding Clients (as Company Admin)

1. Login as company admin
2. Navigate to "Clients"
3. Click "Add Client"
4. Fill in client details
5. Click "Create Client"

### Creating Work Orders

1. Navigate to "Work Orders"
2. Click "New Work Order"
3. Select client
4. Add description
5. Set status and value
6. Click "Create Work Order"

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Traefik (Reverse Proxy)              │
│  orkestri.local → Frontend   api.orkestri.local → Backend│
└────────────────┬──────────────────────┬─────────────────┘
                 │                      │
         ┌───────▼────────┐     ┌──────▼─────────┐
         │    Frontend    │     │    Backend     │
         │  (React+Nginx) │     │   (FastAPI)    │
         │  Port: 80      │     │   Port: 8000   │
         └────────────────┘     └────────┬───────┘
                                         │
                                  ┌──────▼─────────┐
                                  │     MySQL      │
                                  │   Port: 3306   │
                                  └────────────────┘
```

## Multi-Tenancy Flow

1. **User Login** → Receives JWT with company_id
2. **Request to API** → Middleware extracts company_id from token
3. **Database Query** → Automatically filtered by company_id
4. **Platform Admin** → Can access all companies (no filter)

## Troubleshooting

### "Cannot connect to MySQL"

```bash
# Check if MySQL is running
docker ps | grep mysql

# Check if backend can reach MySQL
docker exec orkestri-backend ping mysql

# Check network
docker network inspect traefik-net | grep -A 5 orkestri-backend
docker network inspect traefik-net | grep -A 5 mysql
```

### "404 Not Found" when accessing orkestri.local

```bash
# Verify Traefik labels
docker inspect orkestri-frontend | grep traefik

# Check /etc/hosts
cat /etc/hosts | grep orkestri

# Test direct container access
curl http://localhost:80  # If you've exposed the port
```

### "401 Unauthorized" on API calls

- Check if token is being sent in Authorization header
- Verify token hasn't expired (24h default)
- Check browser console for errors
- Use API docs to test: http://api.orkestri.local/docs

### Database migration errors

```bash
# Check current migration version
docker exec orkestri-backend alembic current

# Run migrations manually
docker exec orkestri-backend alembic upgrade head

# Check migration history
docker exec orkestri-backend alembic history
```

### Frontend shows blank page

```bash
# Check frontend logs
docker-compose logs orkestri-frontend

# Rebuild frontend
docker-compose build --no-cache orkestri-frontend
docker-compose up -d orkestri-frontend

# Check nginx config
docker exec orkestri-frontend cat /etc/nginx/conf.d/default.conf
```

## Useful Commands

### View all logs
```bash
docker-compose logs -f
```

### Restart specific service
```bash
docker-compose restart orkestri-backend
```

### Access backend shell
```bash
docker exec -it orkestri-backend bash
```

### Access database
```bash
docker exec -it mysql mysql -uroot -ppassword orkestri
```

### Stop everything
```bash
docker-compose down
```

### Remove volumes (WARNING: Deletes data)
```bash
docker-compose down -v
```

### Rebuild and restart
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

## Security Checklist for Production

- [ ] Change SECRET_KEY to a secure random string (min 32 chars)
- [ ] Change default admin password
- [ ] Use strong MySQL password
- [ ] Enable HTTPS with SSL certificates in Traefik
- [ ] Configure CORS with specific allowed origins
- [ ] Set up regular database backups
- [ ] Enable rate limiting
- [ ] Add monitoring and logging
- [ ] Use environment variables or secrets management
- [ ] Review and restrict network access
- [ ] Enable Docker security features
- [ ] Keep dependencies updated

## Performance Optimization

1. **Database Indexing**: Already configured on company_id, email fields
2. **Connection Pooling**: Configured in SQLAlchemy
3. **Frontend Caching**: Nginx configured with caching headers
4. **API Rate Limiting**: Consider adding rate limiting middleware
5. **Database Query Optimization**: Use eager loading for relationships

## Backup Strategy

### Database Backup
```bash
docker exec mysql mysqldump -uroot -ppassword orkestri > backup_$(date +%Y%m%d).sql
```

### Restore Database
```bash
docker exec -i mysql mysql -uroot -ppassword orkestri < backup_20240101.sql
```

### Automated Backups
Add to crontab:
```bash
0 2 * * * docker exec mysql mysqldump -uroot -ppassword orkestri > /backups/orkestri_$(date +\%Y\%m\%d).sql
```

## Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Review this guide
3. Check API documentation: http://api.orkestri.local/docs
4. Verify network connectivity and DNS resolution

## Next Steps

1. Customize the frontend UI to match your brand
2. Add more API endpoints as needed
3. Implement email notifications
4. Add file upload functionality
5. Create reports and analytics
6. Implement payment gateway integration
7. Add mobile responsive design improvements
8. Set up monitoring and alerting

Enjoy using Orkestri! 🎉
