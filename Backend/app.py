from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from Routes import auth
from config import settings
from Schemas.auth_schema import UserCreate
from Services.auth_service import create_user, get_user_by_username, get_user_by_email, get_or_create_super_admin_role

app = FastAPI(
    title="B2B CRM API",
    description="API for B2B CRM",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:5173", "http://127.0.0.1:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)

# Include Routers Here
app.include_router(auth.router, prefix="/api")


#========= Create Super Admin on Startup =========
@app.on_event("startup")
async def create_super_admin():
    """
    Ensure a Super Admin exists.
    """

    # Check if Super Admin user already exists
    existing = await get_user_by_username(settings.super_admin_username)
    if existing:
        print(f"Super Admin '{settings.super_admin_username}' already exists")
        return

    # Also check by email to prevent duplicates
    existing_by_email = await get_user_by_email(settings.super_admin_email)
    if existing_by_email:
        print(f"User with Super Admin email '{settings.super_admin_email}' already exists")
        return

    # Create Super Admin role
    super_admin_role = await get_or_create_super_admin_role()

    # Create Super Admin user
    admin_in = UserCreate(
        username=settings.super_admin_username,
        full_name="Super Admin",
        email=settings.super_admin_email,
        phone="1234567890",  # Default phone number for super admin
        password=settings.super_admin_password,
        company_id=None,            # Super Admin = global user
        role_id=super_admin_role.get("role_id", str(super_admin_role["_id"]))   # Use custom role_id if available
    )

    await create_user(admin_in)
    print(f"Super Admin '{settings.super_admin_username}' created successfully with role ID: {super_admin_role.get('role_id')}")


@app.get("/")
async def read_root():
    return {
        "message": "B2B CRM API",
        "version": "1.0.0",
        "status": "running",
        "user": "Bhoomi Techzone Pvt Ltd",
    }

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "API is running"}

@app.get("/api")
async def api_root():
    return {"message": "B2B CRM API", "endpoints": ["/api/auth/login", "/api/auth/register"]}
