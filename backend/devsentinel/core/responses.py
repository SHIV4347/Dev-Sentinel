"""
Standard API response builders for DevSentinel.

Every API endpoint must return a structured response adhering to these models.
"""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class ResponseMeta(BaseModel):
    """Metadata attached to every API response."""

    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: str = Field(default_factory=lambda: datetime.now(UTC).isoformat())


class APIResponse[T](BaseModel):
    """Standard successful response wrapper."""

    success: bool = True
    data: T | None = None
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


class APIErrorDetails(BaseModel):
    """Standard error description."""

    code: str
    message: str
    details: Any = None


class APIErrorResponse(BaseModel):
    """Standard failure response wrapper."""

    success: bool = False
    error: APIErrorDetails
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


def success_response(
    data: Any = None,
    meta: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Construct a JSON-serializable success response dictionary.

    Args:
        data: Payload data.
        meta: Optional custom metadata overrides.

    Returns:
        Structured response dictionary.
    """
    base_meta = ResponseMeta().model_dump()
    if meta:
        base_meta.update(meta)
    return {
        "success": True,
        "data": data,
        "meta": base_meta,
    }


def error_response(
    code: str,
    message: str,
    details: Any = None,
    meta: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Construct a JSON-serializable error response dictionary.

    Args:
        code: Machine-readable error code (e.g., "VALIDATION_ERROR").
        message: Human-readable error message.
        details: Optional structured details (e.g., field errors, violations).
        meta: Optional custom metadata overrides.

    Returns:
        Structured error response dictionary.
    """
    base_meta = ResponseMeta().model_dump()
    if meta:
        base_meta.update(meta)
    return {
        "success": False,
        "error": {
            "code": code,
            "message": message,
            "details": details,
        },
        "meta": base_meta,
    }
