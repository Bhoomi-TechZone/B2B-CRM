from fastapi import HTTPException
from bson import ObjectId
from Database.database import role_permissions_collection

# ================= Super Admin Check =================
def is_super_admin(user: dict) -> bool:
    """
    Check if a user is a global Super Admin.
    """
    return user.get("role_id") and user.get("company_id") is None and user.get("role_name") == "Super Admin"

# ================= Permission Check =================
async def check_permission(user: dict, module_id: str, action: str) -> bool:
    """
    Check if the given user has permission for a specific action on a module.
    Actions: "view", "create", "edit", "delete"
    Super Admin bypasses all restrictions.
    """

    if is_super_admin(user):
        return True  # Super Admin bypasses all permissions

    if not user.get("role_id") or not user.get("company_id"):
        raise HTTPException(status_code=403, detail="Invalid user for permission check")

    # Fetch the role permission document
    role_perm = await role_permissions_collection.find_one({
        "company_id": user["company_id"],
        "role_id": ObjectId(user["role_id"]),
        "module_id": module_id
    })

    if not role_perm:
        raise HTTPException(status_code=403, detail="Permission denied")

    # Check the requested action
    if not role_perm.get(f"can_{action}", False):
        raise HTTPException(status_code=403, detail="Permission denied")

    return True
