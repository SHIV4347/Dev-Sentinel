"""
Documentation Manager & Regulatory API endpoints for DevSentinel.

Exposes endpoints for auditing living documentation freshness and bootstrapping
governance into target repositories.
"""

from __future__ import annotations

from typing import Annotated, Any

from fastapi import APIRouter, Query

from devsentinel.core.config import get_settings
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.docs_manager.models import ProjectInitRequest
from devsentinel.modules.docs_manager.regulator import MultiProjectRegulator
from devsentinel.modules.docs_manager.service import DocumentationManager

router = APIRouter(prefix="/docs", tags=["Documentation Manager"])


@router.get("/audit")
def audit_documentation(
    workspace_path: Annotated[
        str,
        Query(description="Path to target workspace"),
    ] = ".",
) -> dict[str, Any]:
    """Audit documentation freshness and changelog currency across a workspace."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, workspace_path)

    manager = DocumentationManager()
    audit_res = manager.audit_workspace(safe_path)

    return success_response(data=audit_res.model_dump())


@router.post("/init")
def init_project_governance(request: ProjectInitRequest) -> dict[str, Any]:
    """Bootstrap DevSentinel governance, AGENTS.md, and docs structure into target project."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, request.target_path)

    regulator = MultiProjectRegulator()
    result = regulator.init_project_governance(safe_path, project_name=request.project_name)

    return success_response(data=result.model_dump())
