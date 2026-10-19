"""
Integration tests for DevSentinel FastAPI endpoints.
"""

from pathlib import Path

from devsentinel.api.main import app
from devsentinel.core.config import get_settings
from fastapi.testclient import TestClient

client = TestClient(app)


def test_health_endpoint():
    """Verify GET /health returns 200 and standard success response."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"]["status"] == "healthy"
    assert data["data"]["service"] == "DevSentinel"


def test_analyze_workspace_endpoint(tmp_path: Path):
    """Verify POST /analyze/workspace analyzes target folder."""
    # Update settings workspace_root to allow tmp_path
    settings = get_settings()
    settings.workspace_root = tmp_path

    sample_dir = tmp_path / "app"
    sample_dir.mkdir()
    (sample_dir / "index.py").write_text("print('test')\n", encoding="utf-8")

    response = client.post("/analyze/workspace", json={"workspace_path": "app"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert payload["data"]["total_files"] == 1


def test_analyze_security_code_endpoint():
    """Verify POST /analyze/security flags hardcoded secrets."""
    leak_code = 'API_KEY = "sk-live-1234567890abcdef1234567890"\n'
    response = client.post("/analyze/security", json={"code": leak_code})

    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert payload["data"]["total"] >= 1


def test_analyze_standards_code_endpoint():
    """Verify POST /analyze/standards flags naming and type issues."""
    dirty_code = "def BadName(x):\n    return x\n"
    response = client.post("/analyze/standards", json={"code": dirty_code})

    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert payload["data"]["total"] >= 1


def test_violations_summary_endpoint(tmp_path: Path):
    """Verify GET /violations/summary aggregates security and standards results."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    proj_dir = tmp_path / "my_project"
    proj_dir.mkdir()
    (proj_dir / "file.py").write_text('API_KEY = "sk-live-abcdef1234567890"\n', encoding="utf-8")

    response = client.get(f"/violations/summary?workspace_path={proj_dir.resolve()}")
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert payload["data"]["total_violations"] >= 1
    assert "by_severity" in payload["data"]


def test_validation_error_handler():
    """Verify 422 errors return standardized error envelope."""
    response = client.post("/analyze/workspace", json={})
    assert response.status_code == 422
    payload = response.json()
    assert payload["success"] is False
    assert payload["error"]["code"] == "REQUEST_VALIDATION_ERROR"
