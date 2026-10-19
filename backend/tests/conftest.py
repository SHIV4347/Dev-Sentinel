"""
DevSentinel test configuration and shared fixtures.

Fixtures defined here are available to all test modules.
"""

from pathlib import Path

import pytest


@pytest.fixture
def workspace_root(tmp_path: Path) -> Path:
    """Provide a temporary directory simulating a project workspace."""
    return tmp_path


@pytest.fixture
def python_file_with_secret(workspace_root: Path) -> Path:
    """Create a Python file containing a hardcoded secret for security tests."""
    file = workspace_root / "config.py"
    file.write_text('API_KEY = "sk-live-abc123secret"\n')
    return file


@pytest.fixture
def clean_python_file(workspace_root: Path) -> Path:
    """Create a Python file with no security violations."""
    file = workspace_root / "utils.py"
    file.write_text('import os\n\nAPI_KEY = os.environ["API_KEY"]\n')
    return file
