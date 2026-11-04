"""
Compliance Reporter API endpoints for DevSentinel.

Exposes endpoints for computing health grades and exporting audit reports in
Markdown, HTML, or JSON.
"""

from __future__ import annotations

from typing import Annotated, Any

from fastapi import APIRouter, Header, Query, Response

from devsentinel.core.config import get_settings
from devsentinel.core.logging import get_logger
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.auth.service import AuthenticationError, AuthService
from devsentinel.modules.reporter.models import ReportFormat
from devsentinel.modules.reporter.service import ReporterService

logger = get_logger(__name__)

router = APIRouter(prefix="/reporter", tags=["Reporter"])


@router.get("/compliance")
def get_compliance_report(
    workspace_path: Annotated[
        str,
        Query(description="Target workspace directory"),
    ] = ".",
    authorization: str | None = Header(None),
) -> dict[str, Any]:
    """Calculate overall compliance score, grade, and itemized findings."""
    settings = get_settings()
    target_path = workspace_path

    # If user is authenticated, scope to their active workspace
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split("Bearer ", 1)[1].strip()
        auth_service = AuthService()
        try:
            profile = auth_service.verify_token(token)
            active_ws = auth_service.get_user_active_workspace(profile.id)
            if active_ws:
                target_path = active_ws.path
            elif workspace_path == "." and not profile.id.startswith("usr_alex") and not profile.id.startswith("usr_elena") and not profile.id.startswith("usr_devon"):
                # Newly registered user without a linked workspace repository
                return success_response(
                    data={
                        "workspace_path": profile.workspace or "No Workspace Connected",
                        "health_score": {"score": 100.0, "grade": "A+", "rating": "Clean Slate"},
                        "total_violations": 0,
                        "by_severity": {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "INFO": 0},
                        "security_violations_count": 0,
                        "standards_violations_count": 0,
                        "total_files_scanned": 0,
                        "violations": [],
                        "is_empty_workspace": True,
                    }
                )
        except AuthenticationError:
            pass

    safe_path = resolve_safe_path(settings.workspace_root, target_path)

    service = ReporterService()
    report = service.generate_report(safe_path)

    return success_response(data=report.to_dict())


@router.get("/export")
def export_compliance_report(
    workspace_path: Annotated[
        str,
        Query(description="Target workspace directory"),
    ] = ".",
    fmt: Annotated[
        ReportFormat,
        Query(alias="format", description="Export format (markdown, html, json)"),
    ] = ReportFormat.MARKDOWN,
) -> Response:
    """Export compliance report into requested format with appropriate MIME headers."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, workspace_path)

    service = ReporterService()
    report = service.generate_report(safe_path)
    output = service.export(report, fmt=fmt)

    media_types = {
        ReportFormat.MARKDOWN: "text/markdown; charset=utf-8",
        ReportFormat.HTML: "text/html; charset=utf-8",
        ReportFormat.JSON: "application/json; charset=utf-8",
    }
    media_type = media_types.get(fmt, "text/plain; charset=utf-8")

    return Response(content=output, media_type=media_type)


@router.get("/audit-log")
def get_security_audit_log(
    limit: Annotated[int, Query(description="Maximum log entries to return", ge=1, le=100)] = 30,
) -> dict[str, Any]:
    """Retrieve recent Antigravity security gate interception and audit events."""
    import json

    settings = get_settings()
    root = settings.workspace_root
    log_file = root / ".agents" / "security_gate_audit.log"
    curr = root
    while not log_file.exists() and curr != curr.parent:
        candidate = curr / ".agents" / "security_gate_audit.log"
        if candidate.exists():
            log_file = candidate
            break
        curr = curr.parent

    entries: list[dict[str, Any]] = []
    if log_file.exists():
        try:
            lines = log_file.read_text(encoding="utf-8").strip().splitlines()
            for line in lines[-limit:]:
                if line.strip():
                    try:
                        entries.append(json.loads(line))
                    except json.JSONDecodeError:
                        logger.warning("Skipping malformed audit log entry")
        except OSError as exc:
            logger.warning(f"Failed to read audit log file: {exc}")
    return success_response(data={"entries": list(reversed(entries)), "total": len(entries)})


@router.post("/simulate-gate")
def simulate_security_gate(
    payload: dict[str, Any],
) -> dict[str, Any]:
    """Simulate Antigravity PreToolUse hook evaluation live in browser."""
    from devsentinel.integrations.antigravity.hooks.security_gate import process_hook_payload

    result = process_hook_payload(payload)
    return success_response(data=result)
