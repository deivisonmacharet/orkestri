from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.middleware.tenant import TenantIsolationMiddleware
from app.routers import auth, companies, clients, work_orders
from app.core.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    description="Multi-tenant SaaS platform for service businesses",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add tenant isolation middleware
app.add_middleware(TenantIsolationMiddleware)

# Include routers
app.include_router(auth.router)
app.include_router(companies.router)
app.include_router(clients.router)
app.include_router(work_orders.router)


@app.get("/")
async def root():
    return {
        "message": "Welcome to Orkestri API",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
