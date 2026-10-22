"""
Multi-Agent Extensibility and Fleet Governance API endpoints for DevSentinel.

Exposes endpoints for generating platform-native governance rules and provisioning
rules across AI agent ecosystems (Antigravity, Claude Code, Cursor, Copilot, CI/CD).
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from devsentinel.core.config import get_settings
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.multi_agent.models import (
    FleetProvisionRequest,
)
from devsentinel.modules.multi_agent.service import MultiAgentService

router = APIRouter(prefix="/multi-agent", tags=["Multi-Agent Platform"])


@router.get("/platforms")
def list_platforms() -> dict[str, Any]:
    """Catalog all supported AI agent ecosystems and integration points."""
    service = MultiAgentService()
    platforms = service.list_supported_platforms()
    return success_response(data=[p.model_dump() for p in platforms])


@router.post("/generate")
def generate_rules_preview(request: FleetProvisionRequest) -> dict[str, Any]:
    """Generate in-memory preview of governance rules for target platforms."""
    service = MultiAgentService()
    bundle = service.generate_rules_bundle(
        project_name=request.project_name,
        platforms=request.platforms,
    )
    return success_response(data=[f.model_dump() for f in bundle])


@router.post("/provision")
def provision_fleet_rules(request: FleetProvisionRequest) -> dict[str, Any]:
    """Write generated multi-agent governance rules directly to target workspace."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, request.target_path)

    service = MultiAgentService()
    safe_req = FleetProvisionRequest(
        target_path=str(safe_path),
        project_name=request.project_name,
        platforms=request.platforms,
        include_ci=request.include_ci,
    )
    result = service.provision_fleet(safe_req)
    return success_response(data=result.model_dump())
