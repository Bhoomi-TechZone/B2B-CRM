from textwrap import dedent

from config import settings
# from some_email_client import EmailClient  # your provider

# Example: initialize your provider client here
# email_client = EmailClient(api_key=settings.EMAIL_API_KEY)


def _build_password_reset_email(email: str, reset_link: str) -> tuple[str, str]:
    """
    Return (subject, body_text) for a password reset email.
    """
    subject = "Reset your password"

    body = dedent(f"""
    Hi,

    A request was received to reset the password for the account associated with this email address.

    To reset your password, click the link below (or copy and paste it into your browser):

    {reset_link}

    This link will expire in {settings.password_reset_token_expire_minutes} minutes for your security.

    If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.

    If you have any questions or need help, please contact our support team.

    Best regards,
    {getattr(settings, "E-commerce", "Support Team")}
    """).strip()

    return subject, body


async def send_password_reset_email(email: str, token: str) -> None:
    """
    Send password reset email with frontend link.
    Implement provider-specific logic here.
    """
    reset_link = f"{settings.frontend_base_url}/reset-password?token={token}"
    subject, body = _build_password_reset_email(email, reset_link)

    # TODO: integrate your actual email provider here
    # await email_client.send_email(
    #     to=email,
    #     subject=subject,
    #     body=body,          # plain text; or use HTML template variant
    # )

    # For development / local testing
    print("========== PASSWORD RESET EMAIL (DEV) ==========")
    print(f"To: {email}")
    print(f"Subject: {subject}")
    print("Body:")
    print(body)
    print("===============================================")
