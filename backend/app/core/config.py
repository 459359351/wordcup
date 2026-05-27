from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "World Cup Pick'em"
    app_env: str = "local"
    log_level: str = "INFO"
    database_url: str = "postgresql+psycopg://worldcup:worldcup@localhost:5432/worldcup"
    redis_url: str = "redis://localhost:6379/0"
    jwt_secret: str = "change-me-in-local-env"

    model_config = SettingsConfigDict(
        env_file="../.env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
