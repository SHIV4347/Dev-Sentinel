"""
Documentation freshness and governance service for DevSentinel.

Compares source module activity against documentation modification timestamps,
detects stale architecture and API guides, and audits changelog currency.
"""

from __future__ import annotations

import os
from pathlib import Path

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.docs_manager.models import (
    DocAuditItem,
    DocFreshnessStatus,
    WorkspaceDocAuditResult,
)

logger = get_logger(__name__)

# Standard mapping of code components to architectural documentation
DEFAULT_DOC_MAPPINGS: list[dict[str, str]] = [
    {
        "source": "backend/devsentinel/core",
        "doc": "docs/standards/reusable-components.md",
        "description": "Core cross-cutting utilities and reusable helpers",
    },
    {
        "source": "backend/devsentinel/modules/analyzer",
        "doc": "docs/context/module-registry.md",
        "description": "Workspace structure and security analyzer module",
    },
    {
        "source": "backend/devsentinel/modules/standards",
        "doc": "docs/standards/coding-standards.md",
        "description": "AST standards engine and YAML policy rules",
    },
    {
        "source": "backend/devsentinel/modules/registry",
        "doc": "docs/milestones/milestone-3-reusable-code-registry.md",
        "description": "Reusable code registry and AST indexer",
    },
    {
        "source": "backend/devsentinel/modules/reporter",
        "doc": "docs/milestones/milestone-4-compliance-reporter-and-dashboard.md",
        "description": "Compliance reporter and web dashboard",
    },
    {
        "source": "backend/devsentinel/modules/docs_manager",
        "doc": "docs/milestones/milestone-5-documentation-manager-and-governance.md",
        "description": "Documentation manager and regulatory engine",
    },
    {
        "source": "backend",
        "doc": "docs/architecture/backend-architecture.md",
        "description": "Overall backend FastAPI architecture",
    },
    {
        "source": "frontend",
        "doc": "docs/architecture/frontend-architecture.md",
        "description": "Frontend React 18 and UI design system",
    },
]

IGNORE_DIRS: set[str] = {
    ".git",
    ".venv",
    "venv",
    "node_modules",
    "__pycache__",
    ".pytest_cache",
    ".ruff_cache",
    "dist",
    "build",
}


class DocumentationManager:
    """Audits documentation freshness and detects divergence between code and docs."""

    def __init__(self, mappings: list[dict[str, str]] | None = None) -> None:
        self.mappings = mappings or DEFAULT_DOC_MAPPINGS

    def audit_workspace(self, workspace_root: Path | str) -> WorkspaceDocAuditResult:
        """
        Audit documentation health and currency for a target workspace directory.

        Args:
            workspace_root: Target workspace path.

        Returns:
            WorkspaceDocAuditResult with status breakdown and action items.
        """
        root = Path(workspace_root).resolve()
        if not root.is_dir():
            raise AnalysisError(f"Target workspace does not exist or is not a directory: {root}")

        audit_items: list[DocAuditItem] = []
        fresh_count = 0
        stale_count = 0
        missing_count = 0

        for mapping in self.mappings:
            source_rel = mapping["source"]
            doc_rel = mapping["doc"]
            desc = mapping.get("description", "")

            source_path = root / source_rel
            doc_path = root / doc_rel

            if not source_path.exists():
                continue

            source_mtime = self._get_latest_mtime(source_path)
            doc_mtime = doc_path.stat().st_mtime if doc_path.is_file() else None

            if doc_mtime is None:
                missing_count += 1
                audit_items.append(
                    DocAuditItem(
                        source_path=source_rel,
                        doc_path=doc_rel,
                        source_mtime=source_mtime,
                        doc_mtime=None,
                        status=DocFreshnessStatus.MISSING,
                        gap_description=f"Documentation file '{doc_rel}' does not exist for {desc}.",
                        recommendation=f"Create '{doc_rel}' documenting architecture and APIs.",
                    )
                )
            elif source_mtime and source_mtime > (doc_mtime + 5.0):
                stale_count += 1
                gap = round(source_mtime - doc_mtime, 1)
                audit_items.append(
                    DocAuditItem(
                        source_path=source_rel,
                        doc_path=doc_rel,
                        source_mtime=source_mtime,
                        doc_mtime=doc_mtime,
                        status=DocFreshnessStatus.STALE,
                        gap_seconds=gap,
                        gap_description=(
                            f"Code in '{source_rel}' was modified after '{doc_rel}' (lag: {gap}s)."
                        ),
                        recommendation=(
                            f"Review recent changes in '{source_rel}' and update '{doc_rel}'."
                        ),
                    )
                )
            else:
                fresh_count += 1
                audit_items.append(
                    DocAuditItem(
                        source_path=source_rel,
                        doc_path=doc_rel,
                        source_mtime=source_mtime,
                        doc_mtime=doc_mtime,
                        status=DocFreshnessStatus.FRESH,
                        gap_description="Documentation is up to date with source modifications.",
                    )
                )

        # Audit changelog currency
        changelog_path = root / "docs" / "project" / "changelog.md"
        if not changelog_path.exists():
            changelog_path = root / "CHANGELOG.md"

        changelog_updated = True
        if changelog_path.is_file():
            changelog_mtime = changelog_path.stat().st_mtime
            # Get latest source mtime across workspace
            latest_workspace_mtime = self._get_latest_mtime(root)
            if latest_workspace_mtime and latest_workspace_mtime > (changelog_mtime + 60.0):
                # Only flag if there are code changes significantly newer than changelog
                changelog_updated = False
        else:
            changelog_updated = False

        is_healthy = stale_count == 0 and missing_count == 0 and changelog_updated

        return WorkspaceDocAuditResult(
            workspace_path=str(root).replace("\\", "/"),
            items=audit_items,
            fresh_count=fresh_count,
            stale_count=stale_count,
            missing_count=missing_count,
            changelog_updated=changelog_updated,
            is_healthy=is_healthy,
        )

    def _get_latest_mtime(self, target: Path) -> float | None:
        """Find the most recent modification timestamp of any source file in target."""
        if target.is_file():
            return target.stat().st_mtime

        latest: float = 0.0
        for root, dirs, files in os.walk(target):
            # Prune ignored directories
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]

            for file in files:
                # Only consider meaningful source and config files
                if file.endswith((".py", ".ts", ".tsx", ".js", ".jsx", ".json", ".yaml", ".toml")):
                    full_p = Path(root) / file
                    try:
                        mtime = full_p.stat().st_mtime
                        if mtime > latest:
                            latest = mtime
                    except OSError:
                        continue

        return latest if latest > 0.0 else None
