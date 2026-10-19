"""
Integration tests for DevSentinel Reporter API endpoints.
"""

from __future__ import annotations

from pathlib import Path

from devsentinel.api.main import app
from devsentinel.core.config import get_settings
from fastapi.testclient import TestClient

client = TestClient(app)


def test_compliance_report_endpoint(tmp_path: Path):
    """Verify GET /reporter/compliance returns calculated score and breakdown."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    app_dir = tmp_path / "myapp"
    app_dir.mkdir()
    (app_dir / "clean_code.py").write_text(
        '''"""Clean utility."""
def greet_user(name: str) -> str:
    """Return greeting string."""
    return f"Hello {name}"
''',
        encoding="utf-8",
    )

    response = client.get("/reporter/compliance?workspace_path=myapp")
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    data = payload["data"]
    assert "health_score" in data
    assert data["health_score"]["score"] == 100
    assert data["health_score"]["grade"] == "A+"


def test_export_compliance_report_markdown(tmp_path: Path):
    """Verify GET /reporter/export returns text/markdown content."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    response = client.get("/reporter/export?workspace_path=.&format=markdown")
    assert response.status_code == 200
    assert "text/markdown" in response.headers["content-type"]
    assert "# DevSentinel Compliance & Engineering Audit Report" in response.text


def test_export_compliance_report_html(tmp_path: Path):
    """Verify GET /reporter/export returns text/html content."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    response = client.get("/reporter/export?workspace_path=.&format=html")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    assert "<!DOCTYPE html>" in response.text
