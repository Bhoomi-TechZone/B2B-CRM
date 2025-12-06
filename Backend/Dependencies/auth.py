from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from config import settings
from jose import JWTError, jwt
from typing import Optional
from bson import ObjectId

from Database.database import users_collection
from Services.auth_service import serialize_user

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# ========= Current user dependency =========

async def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """
    Decode JWT, ensure access scope, load user from DB.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        user_id: Optional[str] = payload.get("sub")
        scope: Optional[str] = payload.get("scope")
        if user_id is None or scope != "access":
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise credentials_exception

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user",
        )

    return serialize_user(user)