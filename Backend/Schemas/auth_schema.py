from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field, validator

from ..Utility.validator import (
    validate_username,
    validate_full_name,
    validate_phone,
    validate_strong_password,
)

# USER SCHEMAS (Multi-company)
class UserCreate(BaseModel):
    company_id: Optional[str] = None  # now optional for Super Admin
    role_id: Optional[str] = None

    username: str = Field(..., min_length=3, max_length=50)
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=8, max_length=20)
    password: str = Field(..., min_length=8, max_length=128)

    @validator("username")
    def username_validator(cls, v: str) -> str:
        return validate_username(v)

    @validator("full_name")
    def full_name_validator(cls, v: str) -> str:
        return validate_full_name(v)

    @validator("phone")
    def phone_validator(cls, v: str) -> str:
        return validate_phone(v)

    @validator("password")
    def password_validator(cls, v: str) -> str:
        return validate_strong_password(v)


class UserLogin(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=8, max_length=128)

    @validator("username")
    def username_validator(cls, v: str) -> str:
        return validate_username(v)


class UserPublic(BaseModel):
    id: str
    company_id: str                                    
    role_id: Optional[str]                             

    username: str
    full_name: str
    email: EmailStr
    phone: str
    is_active: bool = True
    email_verified: bool = False

    created_at: Optional[datetime] = None


#  TOKEN SCHEMAS (Multi-tenant JWT)
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class TokenPayload(BaseModel):
    user_id: Optional[str] = None       
    username: Optional[str] = None
    company_id: Optional[str] = None 
    role_id: Optional[str] = None     
    scope: Optional[str] = None
    exp: Optional[int] = None

# PASSWORD RESET & CHANGE PASSWORD
class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., description="Password reset JWT token from email link")
    new_password: str = Field(..., min_length=8, max_length=128)

    @validator("new_password")
    def new_password_validator(cls, v: str) -> str:
        return validate_strong_password(v)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=128)

    @validator("new_password")
    def change_password_validator(cls, v: str) -> str:
        return validate_strong_password(v)
