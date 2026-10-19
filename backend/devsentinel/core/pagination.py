"""
Shared pagination parameters and helpers for list endpoints.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from typing import Any, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class PaginationParams(BaseModel):
    """Query parameters for pagination."""

    page: int = Field(default=1, ge=1, description="1-indexed page number")
    page_size: int = Field(default=20, ge=1, le=100, description="Items per page")


class PaginatedResponse[T](BaseModel):
    """Standard paginated collection response."""

    items: list[T]
    total: int
    page: int
    page_size: int
    total_pages: int


def paginate(items: Sequence[Any], params: PaginationParams) -> dict[str, Any]:
    """
    Slice an in-memory sequence according to PaginationParams.

    Args:
        items: Full sequence of items.
        params: Pagination parameters (page, page_size).

    Returns:
        Dictionary representation of PaginatedResponse.
    """
    total = len(items)
    total_pages = max(1, math.ceil(total / params.page_size)) if total > 0 else 1
    offset = (params.page - 1) * params.page_size
    sliced = list(items[offset : offset + params.page_size])

    return {
        "items": sliced,
        "total": total,
        "page": params.page,
        "page_size": params.page_size,
        "total_pages": total_pages,
    }
