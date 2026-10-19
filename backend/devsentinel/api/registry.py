"""
Registry API endpoints for DevSentinel.

Exposes endpoints to list registered components, search for reusable utilities,
and trigger workspace AST indexing.
"""

from __future__ import annotations

from typing import Annotated, Any

from fastapi import APIRouter, Query

from devsentinel.core.config import get_settings
from devsentinel.core.pagination import PaginationParams, paginate
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.registry.models import (
    ComponentType,
    IndexWorkspaceRequest,
)
from devsentinel.modules.registry.service import get_registry_service

router = APIRouter(prefix="/registry", tags=["Registry"])


@router.get("/components")
def list_components(
    component_type: Annotated[
        ComponentType | None,
        Query(description="Optional filter by component type"),
    ] = None,
    page: Annotated[int, Query(ge=1, description="Page number")] = 1,
    page_size: Annotated[int, Query(ge=1, le=100, description="Items per page")] = 20,
) -> dict[str, Any]:
    """List indexed components with pagination and optional type filtering."""
    service = get_registry_service()
    entries = service.list_components(component_type=component_type, limit=10000, offset=0)
    entries_dicts = [e.model_dump() for e in entries]

    pagination_params = PaginationParams(page=page, page_size=page_size)
    paginated_data = paginate(entries_dicts, pagination_params)

    return success_response(data=paginated_data)


@router.get("/search")
def search_components(
    q: Annotated[str, Query(min_length=1, description="Search query keywords")],
    limit: Annotated[int, Query(ge=1, le=50, description="Max matches to return")] = 10,
) -> dict[str, Any]:
    """Perform relevance-scored semantic search across indexed components."""
    service = get_registry_service()
    results = service.search(query=q, limit=limit)

    return success_response(
        data={
            "query": q,
            "total_matches": len(results),
            "results": [r.model_dump() for r in results],
        }
    )


@router.post("/index")
def index_workspace(request: IndexWorkspaceRequest) -> dict[str, Any]:
    """Trigger AST indexing of Python components across a workspace."""
    settings = get_settings()
    target_path_str = request.workspace_root or "."
    safe_path = resolve_safe_path(settings.workspace_root, target_path_str)

    service = get_registry_service()
    count = service.index_workspace(safe_path)

    return success_response(
        data={
            "workspace_root": str(safe_path).replace("\\", "/"),
            "components_indexed": count,
            "total_catalog_size": service.count(),
        }
    )
