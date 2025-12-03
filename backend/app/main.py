from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.models import User
from app.auth import get_password_hash

# Import routers
from app.routes import auth, users, projects, tasks, kpis, alerts

# Create database tables
Base.metadata.create_all(bind=engine)

# Create default admin user if not exists
def create_admin_user():
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@admin.com").first()
        if not admin:
            admin = User(
                email="admin@admin.com",
                hashed_password=get_password_hash("admin123"),
                full_name="Administrator",
                is_admin=True
            )
            db.add(admin)
            db.commit()
            print("✅ Default admin user created: admin@admin.com / admin123")
        else:
            print("ℹ️  Admin user already exists")
    finally:
        db.close()

# Initialize FastAPI app
app = FastAPI(
    title="Project Tracker API",
    description="API para seguimiento de proyectos con autenticación, KPIs y alertas",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(kpis.router)
app.include_router(alerts.router)

@app.on_event("startup")
async def startup_event():
    """Run on application startup"""
    create_admin_user()

@app.get("/")
def read_root():
    """Root endpoint"""
    return {
        "message": "Project Tracker API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
