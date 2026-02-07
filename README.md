# Orkestri - Multi-Tenant SaaS Platform

Complete production-ready multi-tenant SaaS platform for service businesses (upholstery shops, repair shops, workshops, maintenance companies).

## System Overview

### Tech Stack
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, Alembic, MySQL
- **Frontend**: React, Vite, Axios
- **Infrastructure**: Docker, Docker Compose, Traefik
- **Authentication**: JWT with bcrypt password hashing

### Features
- Multi-tenant architecture with complete data isolation
- 3 role-based access levels (platform_admin, company_admin, employee)
- Companies management
- Clients management
- Work orders tracking
- Budgets management
- Payments tracking
- Services catalog
- Portfolio showcase
- Subscriptions management

## Prerequisites

1. **Docker and Docker Compose** installed
2. **MySQL running in Docker** (already configured)
   - Container name: `mysql`
   - Port: 3306
   - Network: `traefik-net`
3. **Traefik** running as reverse proxy
   - Network: `traefik-net`

## Setup Instructions

### Step 1: Clone or Extract Project

Ensure you have the complete `orkestri/` directory structure.

### Step 2: Configure Hosts File

Add these entries to your `/etc/hosts` file:

```bash
sudo nano /etc/hosts
```

Add:
```
127.0.0.1 orkestri.local
127.0.0.1 api.orkestri.local
```

### Step 3: Configure Environment Variables (Optional)

If you want to customize settings, edit `docker-compose.yml`:

```yaml
environment:
  - DB_HOST=mysql
  - DB_PORT=3306
  - DB_USER=root
  - DB_PASSWORD=your-mysql-password
  - DB_NAME=orkestri
  - SECRET_KEY=your-very-secure-secret-key-min-32-characters
```

### Step 4: Build Docker Images

```bash
cd orkestri
docker-compose build
```

This will:
- Build the backend image (FastAPI application)
- Build the frontend image (React application with Nginx)

### Step 5: Start Services

```bash
docker-compose up -d
```

This will:
- Start the backend container
- Run database migrations automatically
- Start the frontend container
- Connect both to `traefik-net` network

### Step 6: Verify Services

Check if containers are running:

```bash
docker-compose ps
```

You should see:
- `orkestri-backend` - running
- `orkestri-frontend` - running

View logs:

```bash
# Backend logs
docker-compose logs -f orkestri-backend

# Frontend logs
docker-compose logs -f orkestri-frontend
```

### Step 7: Create Initial Platform Admin

Create the first platform admin user:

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
            status='active'
        )
        db.add(admin)
        await db.commit()
        print('Admin created successfully!')

asyncio.run(create_admin())
"
```

Or use the API registration endpoint:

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

### Step 8: Access the Application

Open your browser and navigate to:

**Frontend**: http://orkestri.local

**Backend API**: http://api.orkestri.local

**API Documentation**: http://api.orkestri.local/docs

### Step 9: Login

Use the credentials you created:
- Email: `admin@orkestri.local`
- Password: `admin123`

## Usage Flow

### For Platform Admin:

1. Login as platform admin
2. Navigate to Platform Admin dashboard
3. Create companies
4. Create company admin users for each company

### For Company Admin:

1. Login with company admin credentials
2. Manage clients
3. Create work orders
4. Track budgets and payments
5. Manage employees

### For Employees:

1. Login with employee credentials
2. View and update work orders
3. View client information
4. Track work progress

## Database Schema

The system includes these tables:

- **companies**: Multi-tenant company records
- **users**: Users with role-based access
- **clients**: Customer records (per company)
- **budgets**: Project estimates (per company)
- **work_orders**: Service orders (per company)
- **payments**: Payment records (per company)
- **services**: Service catalog (per company)
- **portfolio**: Company portfolio items
- **subscriptions**: Company subscriptions

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register user

### Companies (Platform Admin Only)
- `GET /api/companies` - List all companies
- `POST /api/companies` - Create company
- `GET /api/companies/{id}` - Get company
- `PUT /api/companies/{id}` - Update company
- `DELETE /api/companies/{id}` - Delete company

### Clients
- `GET /api/clients` - List clients
- `POST /api/clients` - Create client
- `GET /api/clients/{id}` - Get client
- `PUT /api/clients/{id}` - Update client
- `DELETE /api/clients/{id}` - Delete client

### Work Orders
- `GET /api/work-orders` - List work orders
- `POST /api/work-orders` - Create work order
- `GET /api/work-orders/{id}` - Get work order
- `PUT /api/work-orders/{id}` - Update work order
- `DELETE /api/work-orders/{id}` - Delete work order

## Security Features

1. **JWT Authentication**: Secure token-based auth
2. **Password Hashing**: Bcrypt for password security
3. **Tenant Isolation**: Automatic company_id filtering
4. **Role-Based Access**: Three-tier permission system
5. **Middleware Protection**: Request-level security

## Stopping the System

```bash
docker-compose down
```

To remove volumes as well:

```bash
docker-compose down -v
```

## Troubleshooting

### Backend won't start
- Check MySQL is running: `docker ps | grep mysql`
- Check MySQL is on traefik-net: `docker network inspect traefik-net`
- Check logs: `docker-compose logs orkestri-backend`

### Frontend can't reach backend
- Verify Traefik routing: Check Traefik dashboard
- Test API directly: `curl http://api.orkestri.local/health`
- Check CORS settings in backend

### Database migration errors
- Check database exists: Login to MySQL and verify `orkestri` database
- Run migrations manually: `docker exec orkestri-backend alembic upgrade head`

### Can't access via browser
- Verify /etc/hosts entries
- Check Traefik is running: `docker ps | grep traefik`
- Verify containers are on traefik-net network

## Development

To run in development mode:

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Production Considerations

1. **Change Secret Key**: Update `SECRET_KEY` in docker-compose.yml
2. **Use HTTPS**: Configure Traefik with SSL certificates
3. **Secure Database**: Use strong MySQL password
4. **Environment Variables**: Use Docker secrets or vault
5. **Backup Strategy**: Regular database backups
6. **Monitoring**: Add logging and monitoring solutions
7. **Update CORS**: Restrict allowed origins in production

## License

Proprietary - All rights reserved
