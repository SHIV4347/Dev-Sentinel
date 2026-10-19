"""
Health check endpoints for DevSentinel API.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from devsentinel.core.responses import success_response

router = APIRouter(tags=["Health"])


@router.get("/health")
def get_health() -> dict[str, Any]:
    """Return health status and API version."""
    return success_response(
        data={
            "status": "healthy",
            "service": "DevSentinel",
            "version": "0.1.0",
        }
    )
