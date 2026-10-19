"""
Unit tests for Documentation Manager and Multi-Project Regulatory Engine.
"""

from __future__ import annotations

import os
import time
from pathlib import Path

from devsentinel.integrations.antigravity.hooks.standards_reminder import evaluate_docs_health
from devsentinel.modules.docs_manager.models import DocFreshnessStatus
from devsentinel.modules.docs_manager.regulator import MultiProjectRegulator
from devsentinel.modules.docs_manager.service import DocumentationManager


def test_docs_freshness_detection(tmp_path: Path):
    """Verify fresh status when documentation is newer than source."""
    src_file = tmp_path / "app.py"
    src_file.write_text("print('hello')\n", encoding="utf-8")

    # Ensure doc is written strictly after source
    time.sleep(0.05)
    doc_file = tmp_path / "doc.md"
    doc_file.write_text("# Doc\n", encoding="utf-8")

    manager = DocumentationManager(
        mappings=[{"source": "app.py", "doc": "doc.md", "description": "App doc"}]
    )
    result = manager.audit_workspace(tmp_path)

    assert result.fresh_count == 1
    assert result.stale_count == 0
    assert result.missing_count == 0
    assert result.items[0].status == DocFreshnessStatus.FRESH


def test_docs_stale_detection(tmp_path: Path):
    """Verify stale status when source is modified after documentation."""
    doc_file = tmp_path / "doc.md"
    doc_file.write_text("# Doc\n", encoding="utf-8")
    # Backdate doc file timestamp
    old_time = time.time() - 3600
    os.utime(doc_file, (old_time, old_time))

    src_file = tmp_path / "app.py"
    src_file.write_text("print('updated')\n", encoding="utf-8")

    manager = DocumentationManager(
        mappings=[{"source": "app.py", "doc": "doc.md", "description": "App doc"}]
    )
    result = manager.audit_workspace(tmp_path)

    assert result.stale_count == 1
    assert result.items[0].status == DocFreshnessStatus.STALE
    assert result.items[0].gap_seconds is not None
    assert result.items[0].gap_seconds > 0


def test_docs_missing_detection(tmp_path: Path):
    """Verify missing status when documentation file does not exist."""
    src_file = tmp_path / "app.py"
    src_file.write_text("print('hello')\n", encoding="utf-8")

    manager = DocumentationManager(
        mappings=[{"source": "app.py", "doc": "nonexistent.md", "description": "Missing doc"}]
    )
    result = manager.audit_workspace(tmp_path)

    assert result.missing_count == 1
    assert result.items[0].status == DocFreshnessStatus.MISSING


def test_multi_project_regulator_bootstrap(tmp_path: Path):
    """Verify bootstrapping governance in a clean external project."""
    target_repo = tmp_path / "external_project"
    target_repo.mkdir()

    regulator = MultiProjectRegulator()
    res = regulator.init_project_governance(target_repo, project_name="Acme Service")

    assert (target_repo / "AGENTS.md").is_file()
    assert (target_repo / ".agents" / "hooks.json").is_file()
    assert (target_repo / ".agents" / "standards.yaml").is_file()
    assert (target_repo / "docs" / "architecture" / "system-overview.md").is_file()
    assert (target_repo / "docs" / "project" / "changelog.md").is_file()
    assert "Acme Service" in (target_repo / "AGENTS.md").read_text(encoding="utf-8")
    assert len(res.files_created) >= 4


def test_standards_reminder_hook_execution(tmp_path: Path):
    """Verify standards_reminder generates PreInvocation injectSteps if lag detected."""
    # Set up stale project in tmp_path
    (tmp_path / "docs" / "project").mkdir(parents=True)
    cl = tmp_path / "docs" / "project" / "changelog.md"
    cl.write_text("# Changelog\n", encoding="utf-8")
    old_time = time.time() - 3600
    os.utime(cl, (old_time, old_time))

    src = tmp_path / "main.py"
    src.write_text("print('new code')\n", encoding="utf-8")

    output = evaluate_docs_health(workspace_root=tmp_path)
    assert "injectSteps" in output
