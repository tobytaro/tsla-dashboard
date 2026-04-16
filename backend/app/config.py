from __future__ import annotations
import os
from pathlib import Path


class Settings:
    """Application configuration."""

    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{BASE_DIR / 'tsla_dashboard.db'}",
    )
    SYMBOL: str = os.getenv("SYMBOL", "TSLA")

    # Scheduler intervals in minutes
    PRICE_INTERVAL_MINUTES: int = int(os.getenv("PRICE_INTERVAL", "5"))
    INDICATOR_INTERVAL_MINUTES: int = int(os.getenv("INDICATOR_INTERVAL", "15"))
    NEWS_INTERVAL_MINUTES: int = int(os.getenv("NEWS_INTERVAL", "30"))

    # Cache TTL in seconds
    CACHE_TTL_SECONDS: int = int(os.getenv("CACHE_TTL", "300"))

    # CORS origins
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]


settings = Settings()
