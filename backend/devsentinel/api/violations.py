"""
Violations reporting API endpoints for DevSentinel.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Query

from devsentinel.core.config import get_settings
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.analyzer.service import SecurityAnalyzer
from devsentinel.modules.standards.service import StandardsService

router = APIRouter(prefix="/violations", tags=["Violations"])


@router.get("/summary")
def get_violations_summary(
    workspace_path: str = Query(default=".", description="Workspace relative or absolute path"),
) -> dict[str, Any]:
    """Return aggregated violations count across security and engineering standards."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, workspace_path)

    security_res = SecurityAnalyzer().scan_workspace(safe_path)
    standards_res = StandardsService().evaluate_workspace(safe_path)

    all_violations = security_res.violations + standards_res.violations

    by_severity: dict[str, int] = {
        "CRITICAL": 0,
        "HIGH": 0,
        "MEDIUM": 0,
        "LOW": 0,
        "INFO": 0,
    }
    for v in all_violations:
        by_severity[v.severity.value] += 1

    return success_response(
        data={
            "workspace_path": str(safe_path).replace("\\", "/"),
            "total_violations": len(all_violations),
            "by_severity": by_severity,
            "security_violations_count": len(security_res.violations),
            "standards_violations_count": len(standards_res.violations),
            "violations": [v.model_dump() for v in all_violations],
        }
    )
