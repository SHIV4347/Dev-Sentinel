"""
Integration tests for Auth API endpoints.
"""

from fastapi.testclient import TestClient

from devsentinel.api.main import app

client = TestClient(app)


def test_auth_demo_login_endpoint():
    """Verify POST /auth/demo-login returns token and profile."""
    response = client.post("/auth/demo-login", json={"demo_id": "security"})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    token = data["data"]["access_token"]
    user = data["data"]["user"]
    assert "Elena Rostova" in user["name"]

    # Test GET /auth/me with Bearer token
    me_res = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["success"] is True
    assert me_data["data"]["email"] == user["email"]


def test_auth_workspaces_endpoint():
    """Verify GET /auth/workspaces returns registered workspaces."""
    response = client.get("/auth/workspaces")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["data"]) >= 1
