"""App settings, loaded from environment variables or the root .env file."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Smart FPL"
    app_env: str = "development"
    # Optional for now. PostgreSQL is not required to run the app.
    database_url: str = ""

    # Looks for ../.env when started from the backend folder; ignored if missing.
    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")


settings = Settings()
