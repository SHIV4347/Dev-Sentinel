"""
Integration tests for Documentation Manager and Regulatory API endpoints.
"""

from __future__ import annotations

from pathlib import Path

from devsentinel.api.main import app
from devsentinel.core.config import get_settings
from fastapi.testclient import TestClient

client = TestClient(app)


def test_docs_audit_endpoint(tmp_path: Path):
    """Verify GET /docs/audit returns workspace documentation health."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    response = client.get("/docs/audit?workspace_path=.")
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    data = payload["data"]
    assert "items" in data
    assert "fresh_count" in data
    assert "is_healthy" in data


def test_docs_init_endpoint(tmp_path: Path):
    """Verify POST /docs/init bootstraps governance into target repository."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    target_dir = tmp_path / "new_repo"
    target_dir.mkdir()

    response = client.post(
        "/docs/init",
        json={"target_path": "new_repo", "project_name": "New Microservice"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert "files_created" in payload["data"]
    assert len(payload["data"]["files_created"]) >= 4
    assert (target_dir / "AGENTS.md").is_file()
