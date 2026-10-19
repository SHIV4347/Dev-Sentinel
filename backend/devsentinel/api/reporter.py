"""
Compliance Reporter API endpoints for DevSentinel.

Exposes endpoints for computing health grades and exporting audit reports in
Markdown, HTML, or JSON.
"""

from __future__ import annotations

from typing import Annotated, Any

from fastapi import APIRouter, Query, Response

from devsentinel.core.config import get_settings
from devsentinel.core.responses import success_response
from devsentinel.core.validators import resolve_safe_path
from devsentinel.modules.reporter.models import ReportFormat
from devsentinel.modules.reporter.service import ReporterService

router = APIRouter(prefix="/reporter", tags=["Reporter"])


@router.get("/compliance")
def get_compliance_report(
    workspace_path: Annotated[
        str,
        Query(description="Target workspace directory"),
    ] = ".",
) -> dict[str, Any]:
    """Calculate overall compliance score, grade, and itemized findings."""
    settings = get_settings()
    safe_path = resolve_safe_path(settings.workspace_root, workspace_path)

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
