"""
Integration tests for the Multi-Agent API endpoints.
"""

from devsentinel.api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_get_platforms_endpoint():
    """Verify /multi-agent/platforms returns supported ecosystems."""
    response = client.get("/multi-agent/platforms")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    platforms = data["data"]
    assert len(platforms) >= 5
    ids = [p["id"] for p in platforms]
    assert "antigravity" in ids
    assert "claude_code" in ids


def test_post_generate_rules_preview():
    """Verify /multi-agent/generate returns rendered rule bundles."""
    payload = {
        "target_path": ".",
        "project_name": "APIPreviewApp",
        "platforms": ["claude_code", "copilot"],
        "include_ci": False,
    }
    response = client.post("/multi-agent/generate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    files = data["data"]
    assert len(files) == 2
    paths = [f["path"] for f in files]
    assert "CLAUDE.md" in paths
    assert ".github/copilot-instructions.md" in paths


def test_post_provision_endpoint(tmp_path):
    """Verify /multi-agent/provision writes rules safely."""
    from devsentinel.core.config import get_settings

    settings = get_settings()
    settings.workspace_root = tmp_path

    target_dir = tmp_path / "prov_repo"
    target_dir.mkdir()

    payload = {
        "target_path": "prov_repo",
        "project_name": "ProvApp",
        "platforms": ["cursor"],
        "include_ci": False,
    }
    response = client.post("/multi-agent/provision", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert (target_dir / ".cursorrules").exists()
