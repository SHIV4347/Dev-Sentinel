"""
Unit tests for DevSentinel SecurityAnalyzer service.
"""

from pathlib import Path

from devsentinel.modules.analyzer.models import Severity
from devsentinel.modules.analyzer.service import SecurityAnalyzer


def test_analyzer_clean_code():
    """Verify clean code produces no violations."""
    analyzer = SecurityAnalyzer()
    code = """
import os

def get_db_url() -> str:
    return os.environ.get("DATABASE_URL", "sqlite:///test.db")
"""
    violations = analyzer.scan_code(code)
    assert len(violations) == 0


def test_analyzer_detects_openai_key():
    """Verify detection of hardcoded OpenAI API key."""
    analyzer = SecurityAnalyzer()
    code = 'OPENAI_KEY = "sk-live-abcdef12345678901234567890"\n'
    violations = analyzer.scan_code(code)

    assert len(violations) >= 1
    rule_ids = [v.rule_id for v in violations]
    assert any(r in ("SEC001", "SEC004") for r in rule_ids)
    assert any(v.severity in (Severity.CRITICAL, Severity.HIGH) for v in violations)


def test_analyzer_detects_aws_key():
    """Verify detection of hardcoded AWS Access Key."""
    analyzer = SecurityAnalyzer()
    code = 'AWS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"\n'
    violations = analyzer.scan_code(code)

    assert any(v.rule_id == "SEC002" for v in violations)


def test_analyzer_detects_private_key():
    """Verify detection of embedded private key."""
    analyzer = SecurityAnalyzer()
    code = 'KEY = "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0..."\n'
    violations = analyzer.scan_code(code)

    assert any(v.rule_id == "SEC005" for v in violations)


def test_analyzer_detects_hardcoded_password():
    """Verify detection of hardcoded password."""
    analyzer = SecurityAnalyzer()
    code = 'user_password = "supersecretpassword123"\n'
    violations = analyzer.scan_code(code)

    assert any(v.rule_id in ("SEC004", "B105") for v in violations)


def test_analyzer_ignores_safe_placeholders():
    """Verify placeholder values in tests do not trigger false positives."""
    analyzer = SecurityAnalyzer()
    code = 'API_KEY = "your_api_key_here"\n'
    violations = analyzer.scan_code(code)
    # Filter for SEC004/SEC001
    sec_violations = [v for v in violations if v.rule_id.startswith("SEC")]
    assert len(sec_violations) == 0


def test_analyzer_scan_file(python_file_with_secret: Path):
    """Verify scan_file detects secret in saved file."""
    analyzer = SecurityAnalyzer()
    violations = analyzer.scan_file(python_file_with_secret)
    assert len(violations) >= 1


def test_analyzer_scan_workspace(
    workspace_root: Path, python_file_with_secret: Path, clean_python_file: Path
):
    """Verify scan_workspace aggregates findings across files."""
    analyzer = SecurityAnalyzer()
    result = analyzer.scan_workspace(workspace_root)

    assert result.files_scanned >= 2
    assert result.has_violations is True
    assert result.critical_count + result.high_count >= 1
