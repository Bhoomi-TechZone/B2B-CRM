from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime

# ROLE SCHEMAS (Company-specific roles)
class RoleBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)
    description: Optional[str] = ""


class RoleCreate(RoleBase):
    company_id: Optional[str] = None  # None for global roles like Super Admin


class RolePublic(RoleBase):
    id: str
    company_id: Optional[str] = None


# MODULE SCHEMAS
class ModuleBase(BaseModel):
    name: str
    description: Optional[str] = None


class ModulePublic(ModuleBase):
    id: str


# ROLE PERMISSION SCHEMAS (matches your UI toggles)
class RolePermissionBase(BaseModel):
    company_id: Optional[str] = None
    role_id: str
    module_id: str

    can_view: bool = False
    can_create: bool = False
    can_edit: bool = False
    can_delete: bool = False


class RolePermissionCreate(RolePermissionBase):
    pass


class RolePermissionPublic(RolePermissionBase):
    id: str