"""
Integration tests for DevSentinel Registry API endpoints.
"""

from __future__ import annotations

from pathlib import Path

from devsentinel.api.main import app
from devsentinel.core.config import get_settings
from devsentinel.modules.registry.models import ComponentType, RegistryEntry
from devsentinel.modules.registry.service import get_registry_service
from fastapi.testclient import TestClient

client = TestClient(app)


def test_registry_index_endpoint(tmp_path: Path):
    """Verify POST /registry/index indexes the target workspace."""
    settings = get_settings()
    settings.workspace_root = tmp_path

    app_dir = tmp_path / "service"
    app_dir.mkdir()
    (app_dir / "calculator.py").write_text(
        '''"""Math utilities."""
def add_integers(a: int, b: int) -> int:
    """Add two numbers together."""
    return a + b
''',
        encoding="utf-8",
    )

    response = client.post("/registry/index", json={"workspace_root": "service"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    assert payload["data"]["components_indexed"] >= 1


def test_registry_components_list_and_pagination():
    """Verify GET /registry/components returns paginated data."""
    service = get_registry_service()
    service.clear()

    # Pre-populate with dummy items
    for i in range(15):
        service.register_entry(
            RegistryEntry(
                id=f"pkg.mod:func_{i}",
                name=f"func_{i}",
                component_type=ComponentType.FUNCTION,
                module_path="pkg.mod",
                file_path="pkg/mod.py",
                line_number=i + 1,
                signature=f"def func_{i}() -> None",
                docstring=f"Test function {i}",
                tags=["test", f"func_{i}"],
            )
        )

    response = client.get("/registry/components?page=1&page_size=10")
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    data = payload["data"]
    assert data["total"] == 15
    assert len(data["items"]) == 10
    assert data["page"] == 1
    assert data["total_pages"] == 2

    # Check page 2
    response2 = client.get("/registry/components?page=2&page_size=10")
    data2 = response2.json()["data"]
    assert len(data2["items"]) == 5


def test_registry_search_endpoint():
    """Verify GET /registry/search returns ranked semantic matches."""
    service = get_registry_service()
    service.clear()

    service.register_entry(
        RegistryEntry(
            id="devsentinel.core.validators:resolve_safe_path",
            name="resolve_safe_path",
            component_type=ComponentType.FUNCTION,
            module_path="devsentinel.core.validators",
            file_path="backend/devsentinel/core/validators.py",
            line_number=10,
            signature="def resolve_safe_path(base_dir: Path, target: str) -> Path",
            docstring="Sanitize path against traversal vulnerabilities.",
            tags=["path", "safe", "resolve", "traversal"],
        )
    )

    response = client.get("/registry/search?q=safe_path")
    assert response.status_code == 200
    payload = response.json()
    assert payload["success"] is True
    data = payload["data"]
    assert data["total_matches"] >= 1
    assert data["results"][0]["entry"]["name"] == "resolve_safe_path"

    # Search for nonexistent term
    empty_resp = client.get("/registry/search?q=completely_absent_token_xyz")
    assert empty_resp.status_code == 200
    assert empty_resp.json()["data"]["total_matches"] == 0
