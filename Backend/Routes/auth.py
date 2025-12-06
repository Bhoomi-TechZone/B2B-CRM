from datetime import timedelta

from bson import ObjectId
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    BackgroundTasks,
)
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt

from config import settings
from fastapi import BackgroundTasks
from Utility.email_sender import send_password_reset_email

from Schemas.auth_schema import (
    UserCreate,
    UserPublic,
    Token,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from Services.auth_service import (
    create_user,
    get_user_by_email,
    get_user_by_username,
    get_user_by_id,
    verify_password,
    create_access_token,
    create_password_reset_token,
    serialize_user,
)
from Database.database import users_collection
from Dependencies.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# ========= Register =========

@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate):
    """
    Register a new user (unique email & username).
    """
    existing_email = await get_user_by_email(user_in.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    existing_username = await get_user_by_username(user_in.username)
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken",
        )

    user = await create_user(user_in)
    return serialize_user(user)


# ========= Login (username + password) =========

@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Authenticate user and return access token.
    OAuth2PasswordRequestForm -> `username` field used as our username.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    user = await get_user_by_username(form_data.username)
    if not user:
        raise credentials_exception

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user",
        )

    if not verify_password(form_data.password, user["password_hash"]):
        raise credentials_exception

    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    token_data = {
        "sub": str(user["_id"]),
        "username": user["username"],
        "scope": "access",
    }
    access_token = create_access_token(token_data, expires_delta=access_token_expires)

    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=int(access_token_expires.total_seconds()),
    )

@router.get("/me", response_model=UserPublic)
async def read_me(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated user profile.
    """
    return current_user


# ========= Forgot password (request reset link) =========

@router.post("/forgot-password", status_code=status.HTTP_200_OK)
async def forgot_password(
    payload: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
):
    user = await get_user_by_email(payload.email)

    if user:
        reset_token = create_password_reset_token(str(user["_id"]))
        background_tasks.add_task(
            send_password_reset_email, payload.email, reset_token
        )

    return {"message": "If that email exists, a password reset link has been sent."}


# ========= Reset password using token =========

@router.post("/reset-password", status_code=status.HTTP_200_OK)
async def reset_password(payload: ResetPasswordRequest):
    """
    Reset password using a valid password-reset token.
    """
    try:
        decoded = jwt.decode(
            payload.token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired token",
        )

    if decoded.get("scope") != "password_reset":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid token scope",
        )

    user_id = decoded.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid token payload",
        )

    user = await get_user_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Hashing is handled by auth_service helper
    from Services.auth_service import hash_password

    new_hash = hash_password(payload.new_password)

    await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"password_hash": new_hash}},
    )

    return {"message": "Password reset successful"}
