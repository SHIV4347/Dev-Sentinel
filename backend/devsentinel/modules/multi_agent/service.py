"""
Service layer for multi-agent platform governance and fleet configuration.

Generates unified, platform-native rule definitions and CI/CD gates across:
- Google Antigravity (AGENTS.md + hooks)
- Claude Code (CLAUDE.md)
- Cursor IDE (.cursorrules + .cursor/rules/)
- GitHub Copilot (.github/copilot-instructions.md)
- GitHub Actions CI/CD (.github/workflows/devsentinel-gate.yml)
"""

from __future__ import annotations

from pathlib import Path

from devsentinel.core.exceptions import ConfigurationError
from devsentinel.core.logging import get_logger
from devsentinel.modules.multi_agent.models import (
    AgentPlatform,
    AgentRuleFile,
    FleetProvisionRequest,
    FleetProvisionResult,
    PlatformMetadata,
)

logger = get_logger(__name__)


class MultiAgentService:
    """Orchestrates governance generation across diverse AI agent ecosystems."""

    @staticmethod
    def list_supported_platforms() -> list[PlatformMetadata]:
        """Return catalog of supported AI agent platforms and integration mechanisms."""
        return [
            PlatformMetadata(
                id=AgentPlatform.ANTIGRAVITY,
                name="Google Antigravity",
                description="Deep lifecycle integration via AGENTS.md rules and .agents/hooks.json",
                rules_file="AGENTS.md",
                hook_support="PreToolUse, PostToolUse, PreInvocation, Stop",
                badge="Native / Tier 1",
            ),
            PlatformMetadata(
                id=AgentPlatform.CLAUDE_CODE,
                name="Anthropic Claude Code",
                description="Proactive governance and tool execution guardrails via CLAUDE.md",
                rules_file="CLAUDE.md",
                hook_support="Tool Approval Rules & CLI Pre-Execution Wrappers",
                badge="Supported / Tier 1",
            ),
            PlatformMetadata(
                id=AgentPlatform.CURSOR,
                name="Cursor IDE",
                description="Context-injected rules via .cursorrules and modern .cursor/rules/*.mdc",
                rules_file=".cursorrules",
                hook_support="LSP / File Watcher / Pre-prompt context",
                badge="Supported / Tier 1",
            ),
            PlatformMetadata(
                id=AgentPlatform.COPILOT,
                name="GitHub Copilot Workspace",
                description="Project-level instructions and workspace constraints",
                rules_file=".github/copilot-instructions.md",
                hook_support="PR Review & Chat Context Injection",
                badge="Supported / Tier 2",
            ),
            PlatformMetadata(
                id=AgentPlatform.GITHUB_ACTIONS,
                name="GitHub Actions CI/CD Gate",
                description="Automated pull-request gate blocking secret leaks and architectural drift",
                rules_file=".github/workflows/devsentinel-gate.yml",
                hook_support="Headless CI Audit & Security Blocking",
                badge="Automated Gate",
            ),
        ]

    def generate_rules_bundle(
        self,
        project_name: str = "DevSentinel Project",
        platforms: list[AgentPlatform] | None = None,
    ) -> list[AgentRuleFile]:
        """Generate tailored governance rule files for the requested platforms."""
        if platforms is None:
            platforms = [
                AgentPlatform.ANTIGRAVITY,
                AgentPlatform.CLAUDE_CODE,
                AgentPlatform.CURSOR,
                AgentPlatform.COPILOT,
                AgentPlatform.GITHUB_ACTIONS,
            ]

        results: list[AgentRuleFile] = []

        if AgentPlatform.ANTIGRAVITY in platforms:
            results.append(self._render_antigravity_rules(project_name))

        if AgentPlatform.CLAUDE_CODE in platforms:
            results.append(self._render_claude_rules(project_name))

        if AgentPlatform.CURSOR in platforms:
            results.extend(self._render_cursor_rules(project_name))

        if AgentPlatform.COPILOT in platforms:
            results.append(self._render_copilot_rules(project_name))

        if AgentPlatform.GITHUB_ACTIONS in platforms:
            results.append(self._render_github_action_gate(project_name))

        return results

    def provision_fleet(self, request: FleetProvisionRequest) -> FleetProvisionResult:
        """Write generated governance rule files into the target workspace."""
        target_path = Path(request.target_path).resolve()
        if not target_path.exists():
            raise ConfigurationError(
                message=f"Target workspace path '{request.target_path}' does not exist.",
                details={"target_path": str(target_path)},
            )

        bundles = self.generate_rules_bundle(
            project_name=request.project_name,
            platforms=request.platforms,
        )

        written_files: list[str] = []
        platforms_set: set[str] = set()

        for bundle in bundles:
            file_dest = target_path / bundle.path
            file_dest.parent.mkdir(parents=True, exist_ok=True)
            file_dest.write_text(bundle.content, encoding="utf-8")
            written_files.append(bundle.path)
            platforms_set.add(bundle.platform.value)

        logger.info(
            f"Provisioned {len(written_files)} governance files for {len(platforms_set)} platforms",
            extra={"target": str(target_path), "files": written_files},
        )

        return FleetProvisionResult(
            target_path=str(target_path),
            created_files=written_files,
            platforms_configured=sorted(platforms_set),
            success=True,
            message=(
                f"Successfully provisioned {len(written_files)} files across "
                f"{len(platforms_set)} agent ecosystems."
            ),
        )

    # --- Renderers ---

    @staticmethod
    def _render_antigravity_rules(project_name: str) -> AgentRuleFile:
        content = f"""# AGENTS.md — {project_name} Governance Rules

Governed by **DevSentinel AI Engineering Governance Layer**.

## Mandatory Engineering Requirements
1. **Never Hardcode Secrets**: All API keys, tokens, and passwords must be loaded from environment variables or .env files.
2. **Documentation-First**: Check `docs/context/` before starting work. Keep `docs/project/changelog.md` up-to-date.
3. **Reuse Existing Utilities**: Before adding a new helper, inspect `docs/standards/reusable-components.md`.
4. **Architecture Boundaries**: Maintain clear module isolation. Avoid circular dependencies.
5. **Quality Verification**: Execute tests (`pytest`) and security linter (`bandit`) before declaring completion.
"""
        return AgentRuleFile(
            path="AGENTS.md",
            content=content,
            description="Antigravity agent prompt injection manifest and behavior contract",
            platform=AgentPlatform.ANTIGRAVITY,
        )

    @staticmethod
    def _render_claude_rules(project_name: str) -> AgentRuleFile:
        content = f"""# CLAUDE.md — {project_name} Developer Guidance

Welcome to **{project_name}**, governed by DevSentinel.

## 🛡️ Critical Safety Policies
- **SECRETS**: NEVER write hardcoded credentials, JWT tokens, AWS keys, or API tokens in any file.
- **TESTS**: Run and verify all test suites before concluding any feature or bug fix.
- **DOCS**: Every meaningful change must include a brief note in `docs/project/changelog.md`.

## 🛠️ Common Commands
- **Run Backend**: `uvicorn devsentinel.api.main:app --reload --port 8000`
- **Run Tests**: `pytest -v`
- **Lint Code**: `ruff check .`
- **Security Scan**: `bandit -r .`
- **DevSentinel Audit**: `python -m devsentinel.cli.main audit .`

## 📐 Architecture Conventions
- API Layer coordinates HTTP responses only (FastAPI).
- Business logic is strictly isolated in the service layer (`modules/*/service.py`).
- Shared utilities live in `core/`.
"""
        return AgentRuleFile(
            path="CLAUDE.md",
            content=content,
            description="Claude Code proactive rule configuration and CLI guide",
            platform=AgentPlatform.CLAUDE_CODE,
        )

    @staticmethod
    def _render_cursor_rules(project_name: str) -> list[AgentRuleFile]:
        cursorrules_content = f"""# {project_name} Cursor Project Rules

- Never commit or generate hardcoded secrets (API keys, passwords, bearer tokens).
- Use typed models (Pydantic / TypeScript interfaces) for all boundaries.
- Adhere to the established project structure and avoid creating duplicate utilities.
- Write unit tests for all newly added functions.
- Enforce strict error handling with structured responses.
"""
        cursor_mdc_content = f"""---
description: Security and architecture guardrails for {project_name}
globs: *
---

# Security & Architecture Standards
1. Use environment variables for sensitive settings.
2. Run `bandit` and `ruff` on Python changes.
3. Update relevant documentation in `docs/` when introducing new modules.
"""
        return [
            AgentRuleFile(
                path=".cursorrules",
                content=cursorrules_content,
                description="Legacy and global Cursor IDE rules",
                platform=AgentPlatform.CURSOR,
            ),
            AgentRuleFile(
                path=".cursor/rules/security.mdc",
                content=cursor_mdc_content,
                description="Modern Cursor MDC scoped security policy",
                platform=AgentPlatform.CURSOR,
            ),
        ]

    @staticmethod
    def _render_copilot_rules(project_name: str) -> AgentRuleFile:
        content = f"""# GitHub Copilot Instructions for {project_name}

## Guidelines
- Follow PEP 8 and project architecture boundaries strictly.
- Never write hardcoded credentials or mock tokens with real-looking formats.
- Prefer existing utilities in shared modules over reimplementing common helpers.
- Keep functions modular and under 40 lines.
- Always include explicit type annotations.
"""
        return AgentRuleFile(
            path=".github/copilot-instructions.md",
            content=content,
            description="GitHub Copilot workspace context instructions",
            platform=AgentPlatform.COPILOT,
        )

    @staticmethod
    def _render_github_action_gate(project_name: str) -> AgentRuleFile:
        content = f"""name: DevSentinel Governance Gate

on:
  pull_request:
    branches: [main, master, develop]
  push:
    branches: [main, master]

jobs:
  governance-gate:
    name: DevSentinel Security & Architecture Audit
    runs-on: ubuntu-latest
    steps:
      - name: Check out repository
        uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: "pip"

      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install ruff bandit pytest pydantic fastapi

      - name: Lint with Ruff
        run: ruff check .

      - name: Bandit Security Scan
        run: bandit -r . -x tests,.venv,venv,node_modules

      - name: DevSentinel CLI Compliance Audit
        run: |
          echo "Verifying AI Engineering Standards for {project_name}..."
          python -m devsentinel.cli.main audit . --fail-on-critical
"""
        return AgentRuleFile(
            path=".github/workflows/devsentinel-gate.yml",
            content=content,
            description="GitHub Actions CI pipeline blocking PRs with critical violations",
            platform=AgentPlatform.GITHUB_ACTIONS,
        )
