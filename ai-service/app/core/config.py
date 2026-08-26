from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "CodePulse Nexus AI Service"
    app_version: str = "1.0.0"
    debug: bool = True
    host: str = "0.0.0.0"
    port: int = 8000

    # Engine selection: "rule" (Phase 1 default) or "ml" (Phase 2).
    model_class: str = "rule"

    # Phase 2 ML settings.
    model_dir: str = "models"
    # When True (default), the service degrades to the rule engine when
    # the ML model is missing, fails to load, or raises during prediction.
    # Set False to fail hard with HTTP 503 instead.
    fallback_to_rule: bool = True
    # Used ONLY by the offline training pipeline (scripts/train.py) to
    # enrich synthetic data with a real PostgreSQL extract. Never used
    # during inference.
    ml_db_dsn: str | None = None

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
