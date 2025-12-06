from pydantic import EmailStr

PASSWORD_SPECIALS = "@$!%*?&"


def validate_username(username: str) -> str:
    if " " in username:
        raise ValueError("Username must not contain spaces")
    if len(username) < 3 or len(username) > 50:
        raise ValueError("Username must be between 3 and 50 characters")
    return username.lower()


def validate_full_name(full_name: str) -> str:
    full_name = full_name.strip()
    if len(full_name) < 2:
        raise ValueError("Full name must be at least 2 characters")
    return full_name


def validate_phone(phone: str) -> str:
    digits = [c for c in phone if c.isdigit()]
    if len(digits) < 8:
        raise ValueError("Phone number must contain at least 8 digits")
    if len(phone) > 20:
        raise ValueError("Phone number is too long")
    return phone


def validate_strong_password(password: str) -> str:
    if len(password) < 8:
        raise ValueError("Password must be at least 8 characters")
    if len(password) > 128:
        raise ValueError("Password must be at most 128 characters")
    if not any(c.isupper() for c in password):
        raise ValueError("Password must contain at least one uppercase letter")
    if not any(c.islower() for c in password):
        raise ValueError("Password must contain at least one lowercase letter")
    if not any(c.isdigit() for c in password):
        raise ValueError("Password must contain at least one digit")
    if not any(c in PASSWORD_SPECIALS for c in password):
        raise ValueError(
            f"Password must contain at least one special character ({PASSWORD_SPECIALS})"
        )
    return password
