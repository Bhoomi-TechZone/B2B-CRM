from fastapi import FastAPI
from Routes import auth
from config import settings
from Schemas.auth_schema import UserCreate
from Services.auth_service import create_user, get_user_by_username, get_or_create_super_admin_role

app = FastAPI(
    title="B2B CRM API",
    description="API for B2B CRM",
    version="1.0.0",
)

# Include Routers Here
app.include_router(auth.router)


#========= Create Super Admin on Startup =========
@app.on_event("startup")
async def create_super_admin():
    """
    Ensure a Super Admin exists.
    """
    existing = await get_user_by_username(settings.super_admin_username)
    if existing:
        print("Super Admin already exists")
        return

    # Create Super Admin role first
    super_admin_role = await get_or_create_super_admin_role() 

    admin_in = UserCreate(
        username=settings.super_admin_username,
        full_name="Super Admin",
        email=settings.super_admin_email,
        password=settings.super_admin_password,
        company_id=None,           # global user
        role_id=str(super_admin_role["_id"])  # assign Super Admin role
    )

    await create_user(admin_in)
    print("Super Admin created successfully")


@app.get("/")
async def read_root():
    return {
        "message": "B2B CRM API",
        "version": "1.0.0",
        "status": "running",
        "user": "Bhoomi Techzone Pvt Ltd",
    }


