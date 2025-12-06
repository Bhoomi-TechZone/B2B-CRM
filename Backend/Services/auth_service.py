# auth_service.py

from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from bson import ObjectId
from jose import jwt
from passlib.context import CryptContext

from config import settings
from Database.database import users_collection, roles_collection, role_permissions_collection
from Schemas.auth_schema import UserCreate

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# =================== Password Hashing ===================
def hash_password(password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    """Verify a plain-text password against a hashed password."""
    return pwd_context.verify(plain, hashed)

# =================== JWT Helpers ===================
def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create a signed JWT access token for authentication."""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "access_token"
    })
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

def create_password_reset_token(user_id: str) -> str:
    """Create a short-lived JWT token for password reset."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.password_reset_token_expire_minutes)
    to_encode = {
        "sub": user_id,
        "scope": "password_reset",
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "password_reset_token"
    }
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

# =================== Super Admin Role ===================
async def get_or_create_super_admin_role() -> dict:
    """Ensure Super Admin role exists, return role document."""
    role = await roles_collection.find_one({"name": "Super Admin", "company_id": None})
    if role:
        return role
    role_data = {
        "name": "Super Admin",
        "description": "Global admin with all permissions",
        "company_id": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    result = await roles_collection.insert_one(role_data)
    return await roles_collection.find_one({"_id": result.inserted_id})

# =================== User Operations ===================
async def get_user_by_email(email: str) -> Optional[dict]:
    """Fetch user by email (case-insensitive)."""
    return await users_collection.find_one({"email": email.lower().strip()})

async def get_user_by_username(username: str) -> Optional[dict]:
    """Fetch user by username (case-insensitive)."""
    return await users_collection.find_one({"username": username.lower().strip()})

async def get_user_by_id(user_id: str) -> Optional[dict]:
    """Fetch user by MongoDB ObjectId."""
    try:
        oid = ObjectId(user_id)
    except Exception:
        return None
    user = await users_collection.find_one({"_id": oid})
    if user and user.get("role_id"):
        role = await roles_collection.find_one({"_id": ObjectId(user["role_id"])})
        if role:
            user["role_name"] = role.get("name")
    return user

async def create_user(user_in: UserCreate) -> dict:
    """Create a new user in the database (supports Super Admin and multi-company)."""
    now = datetime.now(timezone.utc)

    username = user_in.username.lower().strip()
    email = user_in.email.lower().strip()
    phone = (user_in.phone or "").strip()

    # Assign default role if role_id not provided
    role_id = user_in.role_id
    if not role_id and user_in.company_id is not None:
        default_role = await roles_collection.find_one({"name": "User", "company_id": user_in.company_id})
        if default_role:
            role_id = str(default_role["_id"])

    user_doc = {
        "username": username,
        "full_name": user_in.full_name.strip(),
        "email": email,
        "phone": phone,
        "password_hash": hash_password(user_in.password),
        "is_active": True,
        "email_verified": False,
        "company_id": user_in.company_id,  # None for Super Admin
        "role_id": role_id,
        "created_at": now,
        "updated_at": now
    }

    result = await users_collection.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    return user_doc

def serialize_user(user_doc: dict) -> dict:
    """Convert MongoDB user document to a public dict (never expose password)."""
    return {
        "id": str(user_doc["_id"]),
        "username": user_doc.get("username"),
        "full_name": user_doc.get("full_name"),
        "email": user_doc.get("email"),
        "phone": user_doc.get("phone"),
        "is_active": user_doc.get("is_active", True),
        "email_verified": user_doc.get("email_verified", False),
        "company_id": user_doc.get("company_id"),
        "role_id": user_doc.get("role_id"),
        "role_name": user_doc.get("role_name"),
        "created_at": user_doc.get("created_at")
    }

# =================== Permissions ===================
async def has_permission(user: dict, module_id: str, action: str) -> bool:
    """Check if user has permission on a module."""
    if not user:
        return False

    # Super Admin bypass
    if user.get("company_id") is None and user.get("role_name") == "Super Admin":
        return True

    # Company-level role permission
    role_perm = await role_permissions_collection.find_one({
        "company_id": user.get("company_id"),
        "role_id": ObjectId(user.get("role_id")),
        "module_id": module_id
    })
    if not role_perm:
        return False

    return role_perm.get(f"can_{action}", False)
