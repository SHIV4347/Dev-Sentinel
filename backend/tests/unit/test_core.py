"""
Unit tests for DevSentinel core utilities.
"""

from pathlib import Path

import pytest
from devsentinel.core.config import Settings, get_settings
from devsentinel.core.exceptions import (
    SecurityViolationError,
    ValidationError,
)
from devsentinel.core.logging import configure_logging, get_logger
from devsentinel.core.pagination import PaginationParams, paginate
from devsentinel.core.responses import error_response, success_response
from devsentinel.core.validators import resolve_safe_path


def test_settings_default():
    """Verify default Settings values."""
    settings = Settings()
    assert settings.app_name == "DevSentinel"
    assert settings.log_level in ("INFO", "DEBUG", "WARNING", "ERROR")
    assert settings.host == "127.0.0.1"
    assert settings.port == 8000


def test_get_settings_cached():
    """Verify get_settings returns singleton."""
    s1 = get_settings()
    s2 = get_settings()
    assert s1 is s2


def test_resolve_safe_path_valid(tmp_path: Path):
    """Verify safe path resolves inside workspace."""
    workspace = tmp_path / "workspace"
    workspace.mkdir()
    child_file = workspace / "sub" / "file.py"
    child_file.parent.mkdir()
    child_file.touch()

    resolved = resolve_safe_path(workspace, "sub/file.py")
    assert resolved == child_file.resolve()


def test_resolve_safe_path_traversal_blocked(tmp_path: Path):
    """Verify path traversal outside workspace raises ValidationError."""
    workspace = tmp_path / "workspace"
    workspace.mkdir()

    with pytest.raises(ValidationError) as exc_info:
        resolve_safe_path(workspace, "../outside.py")

    assert "Path traversal detected" in str(exc_info.value)


def test_success_response():
    """Verify standard success response structure."""
    resp = success_response(data={"count": 42})
    assert resp["success"] is True
    assert resp["data"] == {"count": 42}
    assert "request_id" in resp["meta"]
    assert "timestamp" in resp["meta"]


def test_error_response():
    """Verify standard error response structure."""
    resp = error_response(code="NOT_FOUND", message="Item not found", details={"id": 123})
    assert resp["success"] is False
    assert resp["error"]["code"] == "NOT_FOUND"
    assert resp["error"]["message"] == "Item not found"
    assert resp["error"]["details"] == {"id": 123}


def test_pagination():
    """Verify paginate splits items correctly."""
    items = list(range(1, 26))  # 25 items
    params = PaginationParams(page=2, page_size=10)
    result = paginate(items, params)

    assert result["page"] == 2
    assert result["page_size"] == 10
    assert result["total"] == 25
    assert result["total_pages"] == 3
    assert result["items"] == [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]


def test_custom_exception_to_dict():
    """Verify exception to_dict serialization."""
    err = SecurityViolationError("Secret detected", details={"file": "test.py"})
    d = err.to_dict()
    assert d["error_type"] == "SecurityViolationError"
    assert d["message"] == "Secret detected"
    assert d["details"] == {"file": "test.py"}


def test_logging_configuration():
    """Verify get_logger returns Logger instance."""
    configure_logging(level="DEBUG")
    log = get_logger("test_module")
    assert log.name == "test_module"
