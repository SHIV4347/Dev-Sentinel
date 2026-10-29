"""
Configuration management for DevSentinel.

All configuration is loaded from environment variables.
No values are hardcoded. Use .env.example as a template for local development.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_prefix="DEVSENTINEL_",
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Application
    app_name: str = "DevSentinel"
    log_level: str = "INFO"

    # Workspace
    workspace_root: Path = Path(".")

    # API Server
    host: str = "127.0.0.1"
    port: int = 8000

    # Database (optional; only used when persistence features are enabled)
    database_url: str | None = None

    @field_validator("workspace_root", mode="before")
    @classmethod
    def resolve_workspace(cls, v: str | Path) -> Path:
        """Ensure workspace_root is an absolute path and points to repository root."""
        p = Path(v).resolve()
        curr = p
        while not (curr / "AGENTS.md").exists() and curr != curr.parent:
            curr = curr.parent
        if (curr / "AGENTS.md").exists():
            return curr
        return p

    @field_validator("log_level", mode="before")
    @classmethod
    def normalise_log_level(cls, v: str) -> str:
        """Normalise log level to uppercase."""
        return v.upper()


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Return the cached application settings singleton.

    Uses lru_cache so environment is read once per process lifetime.
    Call get_settings.cache_clear() in tests to reset between test cases.
    """
    return Settings()
