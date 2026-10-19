"""
Data models for the Documentation Manager module.

Represents documentation freshness states, audit findings, and multi-project
governance initialization payloads.
"""

from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class DocFreshnessStatus(StrEnum):
    """Freshness state of project documentation relative to code."""

    FRESH = "fresh"
    STALE = "stale"
    MISSING = "missing"
    ORPHANED = "orphaned"


class DocAuditItem(BaseModel):
    """Audit entry comparing source module currency against documentation."""

    model_config = ConfigDict(frozen=True)

    source_path: str = Field(..., description="Path to source module or file")
    doc_path: str | None = Field(default=None, description="Associated documentation path")
    source_mtime: float | None = Field(default=None, description="Source last modified timestamp")
    doc_mtime: float | None = Field(default=None, description="Doc last modified timestamp")
    status: DocFreshnessStatus = Field(..., description="Freshness evaluation status")
    gap_seconds: float | None = Field(
        default=None, description="Elapsed seconds doc lagged behind source"
    )
    gap_description: str | None = Field(default=None, description="Summary of currency gap")
    recommendation: str | None = Field(default=None, description="Guidance to restore freshness")


class WorkspaceDocAuditResult(BaseModel):
    """Comprehensive documentation health assessment across a workspace."""

    model_config = ConfigDict(frozen=True)

    workspace_path: str = Field(..., description="Target workspace root")
    items: list[DocAuditItem] = Field(default_factory=list)
    fresh_count: int = Field(default=0, ge=0)
    stale_count: int = Field(default=0, ge=0)
    missing_count: int = Field(default=0, ge=0)
    changelog_updated: bool = Field(
        default=True, description="Whether changelog reflects recent code changes"
    )
    is_healthy: bool = Field(default=True, description="True if no stale or missing docs exist")


class ProjectInitRequest(BaseModel):
    """Payload to bootstrap DevSentinel governance into a target project."""

    target_path: str = Field(..., description="Path to repository or directory to govern")
    project_name: str | None = Field(default=None, description="Human readable project name")


class ProjectInitResponse(BaseModel):
    """Result of bootstrapping governance into a target repository."""

    target_path: str
    files_created: list[str]
    message: str
