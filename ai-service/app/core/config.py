from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "CodePulse Nexus AI Service"
    app_version: str = "1.0.0"
    debug: bool = True
    host: str = "0.0.0.0"
    port: int = 8000

    model_class: str = "rule"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
