"""
Unit tests for the Multi-Agent Platform & Extensibility module and CLI.
"""

from pathlib import Path

from devsentinel.cli.main import build_parser, main
from devsentinel.modules.multi_agent.models import (
    AgentPlatform,
    FleetProvisionRequest,
)
from devsentinel.modules.multi_agent.service import MultiAgentService


def test_list_supported_platforms():
    """Verify all supported AI agent platforms are exposed with metadata."""
    platforms = MultiAgentService.list_supported_platforms()
    assert len(platforms) >= 5

    ids = [p.id for p in platforms]
    assert AgentPlatform.ANTIGRAVITY in ids
    assert AgentPlatform.CLAUDE_CODE in ids
    assert AgentPlatform.CURSOR in ids
    assert AgentPlatform.COPILOT in ids
    assert AgentPlatform.GITHUB_ACTIONS in ids


def test_generate_rules_bundle():
    """Verify rule bundle contents across platforms."""
    service = MultiAgentService()
    bundles = service.generate_rules_bundle(project_name="TestApp")

    filenames = [b.path for b in bundles]
    assert "AGENTS.md" in filenames
    assert "CLAUDE.md" in filenames
    assert ".cursorrules" in filenames
    assert ".cursor/rules/security.mdc" in filenames
    assert ".github/copilot-instructions.md" in filenames
    assert ".github/workflows/devsentinel-gate.yml" in filenames

    # Check content of Claude rules
    claude_rule = next(b for b in bundles if b.path == "CLAUDE.md")
    assert "TestApp" in claude_rule.content
    assert "SECRETS" in claude_rule.content


def test_provision_fleet(tmp_path: Path):
    """Verify writing multi-agent rules into a temporary workspace."""
    service = MultiAgentService()
    req = FleetProvisionRequest(
        target_path=str(tmp_path),
        project_name="FleetProject",
        platforms=[AgentPlatform.CLAUDE_CODE, AgentPlatform.CURSOR],
    )
    result = service.provision_fleet(req)

    assert result.success is True
    assert len(result.created_files) == 3  # CLAUDE.md, .cursorrules, .cursor/rules/security.mdc
    assert (tmp_path / "CLAUDE.md").exists()
    assert (tmp_path / ".cursorrules").exists()
    assert (tmp_path / ".cursor" / "rules" / "security.mdc").exists()


def test_cli_parser_and_subcommands():
    """Verify CLI argument parsing."""
    parser = build_parser()
    args = parser.parse_args(["audit", ".", "--fail-on-critical"])
    assert args.command == "audit"
    assert args.fail_on_critical is True

    init_args = parser.parse_args(["init", ".", "--platform", "claude_code"])
    assert init_args.command == "init"
    assert init_args.platform == "claude_code"


def test_cli_execution_scan(tmp_path: Path):
    """Verify running CLI scan on temporary directory."""
    (tmp_path / "test.py").write_text("x = 1\n", encoding="utf-8")
    ret = main(["scan", str(tmp_path)])
    assert ret == 0


def test_cli_execution_init(tmp_path: Path):
    """Verify running CLI init command."""
    ret = main(["init", str(tmp_path), "--project-name", "CliTest", "--platform", "cursor"])
    assert ret == 0
    assert (tmp_path / ".cursorrules").exists()
