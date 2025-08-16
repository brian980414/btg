# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import List, Optional


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"  # evita el error si en .env hay más variables de las esperadas
    )

    APP_NAME: str = "Tech Test API"
    API_V1_PREFIX: str = "/api/v1"
    ENV: str = "dev"

    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:5173","https://proportfolio.xyz","http://proportfolio.xyz","*"]

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 días

    DB_HOST: str
    DB_PORT: int
    DB_NAME: str
    DB_USER: str
    DB_PASS: str
    
    AWS_REGION: str = "us-east-1"
    AWS_ACCESS_KEY_ID: str
    AWS_SECRET_ACCESS_KEY: str
    SES_FROM: str 
    SES_CONFIGURATION_SET: str | None = None
    SES_IN_SANDBOX: bool = False

    SQLALCHEMY_DATABASE_URI: Optional[str] = None  # opcional en .env

    @property
    def SQLALCHEMY_URL(self) -> str:
        """
        Devuelve la URL de conexión a la base de datos.
        Si SQLALCHEMY_DATABASE_URI está en el .env, lo usa.
        Si no, la construye con las variables de Postgres.
        """
        return self.SQLALCHEMY_DATABASE_URI or (
            f"postgresql+psycopg://{self.DB_USER}:{self.DB_PASS}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
