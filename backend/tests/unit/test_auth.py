"""
Unit tests for the Authentication module.
"""

from pathlib import Path

import pytest

from devsentinel.modules.auth.models import (
    UserRegisterRequest,
    UserRole,
)
from devsentinel.modules.auth.service import AuthenticationError, AuthService


def test_auth_service_registration_and_login(tmp_path: Path):
    """Verify user registration, password hashing, and login."""
    db_file = tmp_path / "test_auth.db"
    service = AuthService(db_path=db_file)

    req = UserRegisterRequest(
        email="dev@enterprise.io",
        password="secretpassword123",
        name="Sarah Connor",
        role=UserRole.LEAD_ARCHITECT.value,
        workspace="dev-sentinel",
    )
    res = service.register_user(req)
    assert res.access_token is not None
    assert res.user.email == "dev@enterprise.io"
    assert res.user.name == "Sarah Connor"

    # Test login
    login_res = service.login_user("dev@enterprise.io", "secretpassword123")
    assert login_res.access_token is not None
    assert login_res.user.id == res.user.id

    # Test bad password
    with pytest.raises(AuthenticationError):
        service.login_user("dev@enterprise.io", "wrongpassword")

    # Verify token
    profile = service.verify_token(login_res.access_token)
    assert profile.id == res.user.id


def test_auth_service_demo_login(tmp_path: Path):
    """Verify 1-click demo persona authentication."""
    db_file = tmp_path / "test_auth_demo.db"
    service = AuthService(db_path=db_file)

    demo_res = service.demo_login("architect")
    assert demo_res.user.role == UserRole.LEAD_ARCHITECT.value
    assert "Alex Vance" in demo_res.user.name
