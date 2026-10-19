"""
Multi-project regulatory engine for DevSentinel.

Bootstraps engineering governance, AGENTS.md rules, and Antigravity lifecycle
hooks into external projects and evaluates their living documentation compliance.
"""

from __future__ import annotations

from pathlib import Path

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.docs_manager.models import (
    ProjectInitResponse,
    WorkspaceDocAuditResult,
)
from devsentinel.modules.docs_manager.service import DocumentationManager

logger = get_logger(__name__)

DEFAULT_AGENTS_RULE_TEMPLATE = """# AGENTS.md — Mandatory Engineering Rules for {project_name}

This file contains mandatory engineering constraints for AI coding agents operating within this repository.

## 1. Documentation-First
- Check `docs/` before implementing new features.
- Update `docs/project/changelog.md` and `docs/project/progress.md` after meaningful changes.

## 2. Security Standards
- Never hardcode secrets, tokens, passwords, or credentials in source code.
- Validate external inputs and sanitize file paths against directory traversal.

## 3. Reuse-First
- Check for existing utility functions and services before writing duplicate code.

## 4. Governance
- Regulated by DevSentinel AI Engineering Governance Platform.
"""

DEFAULT_STANDARDS_YAML = """version: "1.0"
policies:
  naming_conventions:
    enabled: true
    severity: "MEDIUM"
  type_annotations:
    enabled: true
    severity: "LOW"
  function_length:
    enabled: true
    max_lines: 40
    severity: "LOW"
"""

DEFAULT_HOOKS_JSON = """{
  "security-gate": {
    "enabled": true,
    "_description": "DevSentinel security gate: blocks hardcoded secrets",
    "PreToolUse": [
      {
        "matcher": "write_to_file|replace_file_content|multi_replace_file_content",
        "hooks": [
          {
            "type": "command",
            "command": "python .agents/hooks/security_gate.py",
            "timeout": 15
          }
        ]
      }
    ]
  }
}
"""


class MultiProjectRegulator:
    """Regulates external codebases by bootstrapping and auditing governance frameworks."""

    def __init__(self, doc_manager: DocumentationManager | None = None) -> None:
        self.doc_manager = doc_manager or DocumentationManager()

    def init_project_governance(
        self,
        target_path: Path | str,
        project_name: str | None = None,
    ) -> ProjectInitResponse:
        """
        Bootstrap DevSentinel governance, AGENTS.md, and baseline docs into any repository.

        Args:
            target_path: Path to target project repository.
            project_name: Optional project name for templated headers.

        Returns:
            ProjectInitResponse detailing created files.
        """
        root = Path(target_path).resolve()
        if not root.is_dir():
            raise AnalysisError(f"Target directory does not exist: {root}")

        name = project_name or root.name
        files_created: list[str] = []

        # 1. Root AGENTS.md
        agents_md = root / "AGENTS.md"
        if not agents_md.exists():
            agents_md.write_text(
                DEFAULT_AGENTS_RULE_TEMPLATE.format(project_name=name),
                encoding="utf-8",
            )
            files_created.append("AGENTS.md")

        # 2. .agents/ directory
        agents_dir = root / ".agents"
        agents_dir.mkdir(parents=True, exist_ok=True)

        standards_yaml = agents_dir / "standards.yaml"
        if not standards_yaml.exists():
            standards_yaml.write_text(DEFAULT_STANDARDS_YAML, encoding="utf-8")
            files_created.append(".agents/standards.yaml")

        hooks_json = agents_dir / "hooks.json"
        if not hooks_json.exists():
            hooks_json.write_text(DEFAULT_HOOKS_JSON, encoding="utf-8")
            files_created.append(".agents/hooks.json")

        # 3. Documentation templates in docs/
        doc_dirs = [
            root / "docs" / "architecture",
            root / "docs" / "standards",
            root / "docs" / "project",
        ]
        for d in doc_dirs:
            d.mkdir(parents=True, exist_ok=True)

        system_overview = root / "docs" / "architecture" / "system-overview.md"
        if not system_overview.exists():
            system_overview.write_text(
                f"# System Overview — {name}\n\nDocument system architecture and data flows here.\n",
                encoding="utf-8",
            )
            files_created.append("docs/architecture/system-overview.md")

        changelog = root / "docs" / "project" / "changelog.md"
        if not changelog.exists():
            changelog.write_text(
                f"# Changelog — {name}\n\nRecord meaningful changes here.\n\n## [0.1.0] - Initial Setup\n- Established DevSentinel governance.\n",
                encoding="utf-8",
            )
            files_created.append("docs/project/changelog.md")

        logger.info(
            "Project governance bootstrapped",
            extra={"target": str(root), "files_created": files_created},
        )

        return ProjectInitResponse(
            target_path=str(root).replace("\\", "/"),
            files_created=files_created,
            message=f"Successfully initialized DevSentinel governance for '{name}' ({len(files_created)} files created).",
        )

    def audit_external_project(self, target_path: Path | str) -> WorkspaceDocAuditResult:
        """Audit documentation health and currency for an external project."""
        return self.doc_manager.audit_workspace(target_path)
