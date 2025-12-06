from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    mongodb_uri: str
    mongodb_db: str

    jwt_secret_key: str
    jwt_algorithm: str
    access_token_expire_minutes: int
    refresh_token_expire_days: int

    super_admin_username: str
    super_admin_password: str
    super_admin_email: str 

    password_reset_token_expire_minutes: int = 30
    frontend_base_url: str
    project_name: str

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
    )

settings = Settings()


from fastapi_mail import ConnectionConfig

MAIL_CONF = ConnectionConfig(
    MAIL_USERNAME="your_smtp_username",
    MAIL_PASSWORD="your_smtp_password_or_api_key",
    MAIL_FROM="Your App <no-reply@yourdomain.com>",
    MAIL_PORT=587,
    MAIL_SERVER="smtp.yourprovider.com",  
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True,
)



