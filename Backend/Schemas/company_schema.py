from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime


# COMPANY SCHEMAS
class CompanyBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str]
    address: Optional[str]
    subscription_plan: str = "free"  # free, basic, pro, enterprise
    status: str = "active"           # active, suspended


class CompanyCreate(CompanyBase):
    pass


class CompanyPublic(CompanyBase):
    id: str
    created_at: datetime