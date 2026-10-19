"""
Analyzer API endpoints for DevSentinel.

Exposes workspace structure analysis, security scanning, and standards policy evaluation.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, Field

from devsentinel.core.config import get_settings
from devsentinel.core.exceptions import ValidationError
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.analyzer.service import SecurityAnalyzer
from devsentinel.modules.analyzer.workspace import WorkspaceAnalyzer
from devsentinel.modules.standards.policy_loader import load_policy_from_yaml
from devsentinel.modules.standards.service import StandardsService

router = APIRouter(prefix="/analyze", tags=["Analyzer"])


class WorkspaceAnalyzeRequest(BaseModel):
    """Payload for workspace structure analysis."""

    workspace_path: str = Field(description="Path to target project workspace")


class SecurityScanRequest(BaseModel):
    """Payload for security vulnerability and secret scanning."""

    workspace_path: str | None = Field(default=None, description="Path to scan workspace")
    code: str | None = Field(default=None, description="Raw Python code snippet to scan")
    file_path: str | None = Field(
        default=None, description="File path associated with code snippet"
    )


class StandardsEvaluateRequest(BaseModel):
    """Payload for engineering standards evaluation."""

    workspace_path: str | None = Field(default=None, description="Path to scan workspace")
    code: str | None = Field(default=None, description="Raw Python code snippet to evaluate")
    file_path: str | None = Field(
        default=None, description="File path associated with code snippet"
    )
    policy_yaml: str | None = Field(
        default=None, description="Optional custom policy in YAML format"
    )


@router.post("/workspace")
def analyze_workspace(request: WorkspaceAnalyzeRequest) -> dict[str, Any]:
    """Analyze repository layout, languages, frameworks, and dependency files."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, request.workspace_path)

    analyzer = WorkspaceAnalyzer()
    result = analyzer.analyze(safe_path)
    return success_response(data=result.model_dump())


@router.post("/security")
def scan_security(request: SecurityScanRequest) -> dict[str, Any]:
    """Scan workspace or code snippet for hardcoded secrets and Bandit vulnerabilities."""
    settings = get_settings()
    analyzer = SecurityAnalyzer()

    if request.code is not None:
        violations = analyzer.scan_code(request.code, file_path=request.file_path or "<input>")
        result = [v.model_dump() for v in violations]
        return success_response(data={"violations": result, "total": len(result)})

    if request.workspace_path is not None:
        safe_path = resolve_safe_path(settings.workspace_root, request.workspace_path)
        scan_res = analyzer.scan_workspace(safe_path)
        return success_response(data=scan_res.model_dump())

    raise ValidationError("Either 'code' or 'workspace_path' must be provided in request payload")


@router.post("/standards")
def evaluate_standards(request: StandardsEvaluateRequest) -> dict[str, Any]:
    """Evaluate workspace or code snippet against engineering standards."""
    settings = get_settings()
    service = StandardsService()
    policy = load_policy_from_yaml(request.policy_yaml) if request.policy_yaml else None

    if request.code is not None:
        violations = service.evaluate_code(
            code=request.code,
            file_path=request.file_path or "<input>",
            policy=policy,
        )
        result = [v.model_dump() for v in violations]
        return success_response(data={"violations": result, "total": len(result)})

    if request.workspace_path is not None:
        safe_path = resolve_safe_path(settings.workspace_root, request.workspace_path)
        eval_res = service.evaluate_workspace(safe_path, policy=policy)
        return success_response(data=eval_res.model_dump())

    raise ValidationError("Either 'code' or 'workspace_path' must be provided in request payload")
