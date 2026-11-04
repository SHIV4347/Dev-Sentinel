"""
Integration tests for DevSentinel Antigravity security gate hook.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from devsentinel.integrations.antigravity.hooks.security_gate import (
    process_hook_payload,
)


@pytest.fixture(autouse=True)
def isolate_test_audit_log(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """Ensure integration tests write to a test-isolated audit log."""
    test_log = tmp_path / "test_audit.log"
    monkeypatch.setenv("DEVSENTINEL_AUDIT_LOG_PATH", str(test_log))
    return test_log


def test_hook_payload_clean_write():
    """Verify clean code write receives allow decision."""
    payload = {
        "toolCall": {
            "name": "write_to_file",
            "args": {
                "TargetFile": "math_utils.py",
                "CodeContent": "def add(x: int, y: int) -> int:\n    return x + y\n",
            },
        }
    }
    result = process_hook_payload(payload)
    assert result == {"decision": "allow"}


def test_hook_payload_secret_write_denied():
    """Verify write with hardcoded secret is denied with explanatory reason."""
    payload = {
        "toolCall": {
            "name": "write_to_file",
            "args": {
                "TargetFile": "secrets_config.py",
                "CodeContent": 'API_KEY = "sk-live-abcdef12345678901234567890"\n',
            },
        }
    }
    result = process_hook_payload(payload)
    assert result["decision"] == "deny"
    assert "DevSentinel Security Gate BLOCKED" in result["reason"]
    assert "secrets_config.py" in result["reason"]


def test_hook_payload_post_tool_use():
    """Verify PostToolUse event returns empty object per Antigravity contract."""
    payload = {
        "stepIdx": 5,
        "workspacePaths": ["/dummy/workspace"],
    }
    result = process_hook_payload(payload)
    assert result == {}


def test_hook_cli_subprocess_allow(tmp_path: Path):
    """Verify CLI hook execution via subprocess allows clean code."""
    hook_script = (
        Path(__file__).resolve().parents[2]
        / "devsentinel"
        / "integrations"
        / "antigravity"
        / "hooks"
        / "security_gate.py"
    )

    clean_payload = {
        "toolCall": {
            "name": "write_to_file",
            "args": {
                "TargetFile": "app.py",
                "CodeContent": "print('Hello DevSentinel')\n",
            },
        }
    }

    proc = subprocess.run(
        [sys.executable, str(hook_script)],
        input=json.dumps(clean_payload),
        capture_output=True,
        text=True,
    )

    assert proc.returncode == 0
    data = json.loads(proc.stdout.strip())
    assert data["decision"] == "allow"


def test_hook_cli_subprocess_deny(tmp_path: Path):
    """Verify CLI hook execution via subprocess blocks code with hardcoded secrets."""
    hook_script = (
        Path(__file__).resolve().parents[2]
        / "devsentinel"
        / "integrations"
        / "antigravity"
        / "hooks"
        / "security_gate.py"
    )

    leak_payload = {
        "toolCall": {
            "name": "write_to_file",
            "args": {
                "TargetFile": "creds.py",
                "CodeContent": 'GITHUB_TOKEN = "ghp_123456789012345678901234567890123456"\n',
            },
        }
    }

    proc = subprocess.run(
        [sys.executable, str(hook_script)],
        input=json.dumps(leak_payload),
        capture_output=True,
        text=True,
    )

    assert proc.returncode == 0
    data = json.loads(proc.stdout.strip())
    assert data["decision"] == "deny"
    assert "DevSentinel Security Gate BLOCKED" in data["reason"]


def test_hook_cli_direct_file_scan(python_file_with_secret: Path):
    """Verify direct file scan CLI mode exits non-zero on violation."""
    hook_script = (
        Path(__file__).resolve().parents[2]
        / "devsentinel"
        / "integrations"
        / "antigravity"
        / "hooks"
        / "security_gate.py"
    )

    proc = subprocess.run(
        [sys.executable, str(hook_script), "--file", str(python_file_with_secret)],
        capture_output=True,
        text=True,
    )

    assert proc.returncode == 1
    assert "DevSentinel Security Gate BLOCKED" in proc.stdout
