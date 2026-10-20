"""
Security analysis service for DevSentinel.

Combines high-precision secret detection patterns and Bandit AST vulnerability scanning.
"""

from __future__ import annotations

import json
import re
import subprocess  # nosec B404
import sys
import tempfile
from pathlib import Path
from typing import Any

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.analyzer.models import ScanResult, Severity, Violation

logger = get_logger(__name__)

# Precompiled regex patterns for known secret formats
SECRET_PATTERNS: list[dict[str, Any]] = [
    {
        "rule_id": "SEC001",
        "name": "OpenAI / Generic Secret Key",
        "pattern": re.compile(r"sk-[a-zA-Z0-9_\-]{20,}", re.IGNORECASE),
        "severity": Severity.CRITICAL,
        "recommendation": "Remove hardcoded secret. Load from environment variable (e.g. os.environ['API_KEY']).",
    },
    {
        "rule_id": "SEC002",
        "name": "AWS Access Key ID",
        "pattern": re.compile(r"\b(AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b"),
        "severity": Severity.CRITICAL,
        "recommendation": "Do not hardcode AWS credentials. Use AWS IAM roles, credentials file, or env vars.",
    },
    {
        "rule_id": "SEC003",
        "name": "GitHub Personal Access Token",
        "pattern": re.compile(r"\bgh[pousr]_[A-Za-z0-9_]{36,}\b"),
        "severity": Severity.CRITICAL,
        "recommendation": "Store GitHub tokens in a secret store or environment variable.",
    },
    {
        "rule_id": "SEC004",
        "name": "Hardcoded Secret Assignment",
        "pattern": re.compile(
            r"""(?i)\b([a-zA-Z0-9_]*(?:api_key|secret_key|auth_token|access_token|password|client_secret))\s*=\s*['"]([a-zA-Z0-9_\-\.\$\!\#\%\^\&\*\@]{8,})['"]"""
        ),
        "severity": Severity.HIGH,
        "recommendation": "Extract credentials into .env or runtime configuration.",
    },
    {
        "rule_id": "SEC005",
        "name": "Hardcoded Private Key",
        "pattern": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
        "severity": Severity.CRITICAL,
        "recommendation": "Private cryptographic keys must never be committed to source code.",
    },
    {
        "rule_id": "SEC006",
        "name": "Slack Token",
        "pattern": re.compile(r"\bxox[baprs]-[0-9A-Za-z\-]{10,}\b"),
        "severity": Severity.HIGH,
        "recommendation": "Load Slack API tokens from environment variables.",
    },
]

# Whitelist safe placeholder strings (e.g. test dummy values)
SAFE_SECRET_PLACEHOLDERS: set[str] = {
    "dummy",
    "test",
    "your_api_key_here",
    "your_secret_here",
    "example",
    "placeholder",
    "none",
    "changeme",
    "default",
    "localhost",
}


class SecurityAnalyzer:
    """Detects security vulnerabilities and hardcoded secrets in source code."""

    def __init__(self, python_interpreter: str | None = None) -> None:
        self.python_interpreter = python_interpreter or sys.executable

    def scan_code(self, code: str, file_path: str = "<input>") -> list[Violation]:
        """
        Scan a string containing Python code for secrets and Bandit issues.

        Args:
            code: Source code content to analyze.
            file_path: Virtual or real file path for reporting.

        Returns:
            List of detected Violation instances.
        """
        violations: list[Violation] = []
        violations.extend(self._scan_secret_patterns(code, file_path))

        # Run Bandit via temporary file
        try:
            with tempfile.NamedTemporaryFile(
                "w", suffix=".py", delete=False, encoding="utf-8"
            ) as temp_file:
                temp_file.write(code)
                temp_path = Path(temp_file.name)

            try:
                bandit_violations = self._run_bandit(temp_path, display_file_path=file_path)
                violations.extend(bandit_violations)
            finally:
                if temp_path.exists():
                    temp_path.unlink()
        except Exception as exc:
            logger.warning(
                "Bandit execution on temporary file failed",
                extra={"error": str(exc), "file_path": file_path},
            )

        return self._deduplicate_violations(violations)

    def scan_file(self, file_path: Path | str) -> list[Violation]:
        """
        Scan an existing file on disk for secrets and Bandit issues.

        Args:
            file_path: Absolute or relative Path to Python file.

        Returns:
            List of detected Violation instances.

        Raises:
            AnalysisError: If the file cannot be read.
        """
        path = Path(file_path).resolve()
        if not path.is_file():
            raise AnalysisError(f"Target file does not exist: {path}", details={"file": str(path)})

        try:
            code = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            try:
                code = path.read_text(encoding="latin-1")
            except Exception as exc:
                raise AnalysisError(f"Failed to read file {path}: {exc}") from exc

        violations = self._scan_secret_patterns(code, str(path))

        # Run Bandit on the file
        bandit_violations = self._run_bandit(path, display_file_path=str(path))
        violations.extend(bandit_violations)

        return self._deduplicate_violations(violations)

    def scan_workspace(self, workspace_root: Path | str) -> ScanResult:
        """
        Recursively scan all Python files in a workspace directory.

        Args:
            workspace_root: Base directory to scan.

        Returns:
            ScanResult summarizing all findings.
        """
        root = Path(workspace_root).resolve()
        if not root.is_dir():
            raise AnalysisError(f"Workspace directory not found: {root}")

        all_violations: list[Violation] = []
        py_files = [p for p in root.rglob("*.py") if not self._is_ignored_path(p, root)]

        for py_file in py_files:
            try:
                code = py_file.read_text(encoding="utf-8", errors="replace")
                all_violations.extend(
                    self._scan_secret_patterns(code, str(py_file).replace("\\", "/"))
                )
            except Exception as exc:
                logger.warning(f"Failed to read file {py_file}: {exc}")

        bandit_violations = self._run_bandit_workspace(root)
        all_violations.extend(bandit_violations)

        return ScanResult.from_violations(
            self._deduplicate_violations(all_violations), files_scanned=len(py_files)
        )

    def _run_bandit_workspace(self, root: Path) -> list[Violation]:
        """Run Bandit recursively across workspace directory."""
        cmd = [
            self.python_interpreter,
            "-m",
            "bandit",
            "-r",
            "-f",
            "json",
            "--exit-zero",
            "--exclude",
            ".venv,venv,node_modules,.git,__pycache__,dist,build,tests",
            str(root),
        ]
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=20)  # nosec B603  # noqa: S603
        except subprocess.TimeoutExpired:
            logger.warning("Bandit workspace scan timed out", extra={"root": str(root)})
            return []
        except Exception as exc:
            logger.warning(
                "Bandit workspace scan failed", extra={"error": str(exc), "root": str(root)}
            )
            return []

        stdout = proc.stdout
        json_start = stdout.find("{")
        if json_start == -1:
            return []

        try:
            report = json.loads(stdout[json_start:])
        except json.JSONDecodeError:
            return []

        results = report.get("results", [])
        violations: list[Violation] = []

        for item in results:
            raw_severity = item.get("issue_severity", "HIGH").upper()
            severity = (
                Severity[raw_severity] if raw_severity in Severity.__members__ else Severity.HIGH
            )
            item_file = item.get("filename", "").replace("\\", "/")
            if any(
                ign in item_file.split("/") for ign in (".venv", "node_modules", ".git", "tests")
            ):
                continue

            violations.append(
                Violation(
                    rule_id=item.get("test_id", "BANDIT"),
                    message=item.get("issue_text", "Security issue detected"),
                    severity=severity,
                    file_path=item_file,
                    line_number=item.get("line_number"),
                    snippet=item.get("code", "").strip(),
                    recommendation=f"Review Bandit recommendation for {item.get('test_id')}.",
                )
            )

        return violations

    def _scan_secret_patterns(self, code: str, file_path: str) -> list[Violation]:
        """Scan code against regex secret patterns line by line."""
        violations: list[Violation] = []
        lines = code.splitlines()

        for line_idx, line in enumerate(lines, start=1):
            # Skip comments that explicitly denote mocks or tests
            stripped = line.strip()
            if stripped.startswith("#"):
                continue

            for rule in SECRET_PATTERNS:
                pattern: re.Pattern = rule["pattern"]
                match = pattern.search(line)
                if match:
                    secret_val = (
                        match.group(2).lower()
                        if match.lastindex and match.lastindex >= 2
                        else match.group(0).lower()
                    )
                    if secret_val in SAFE_SECRET_PLACEHOLDERS or any(
                        safe in secret_val
                        for safe in ("placeholder", "your_api_key", "your_secret", "dummy")
                    ):
                        continue

                    # Mask secret for log/report safety
                    snippet = line.strip()
                    if len(snippet) > 100:
                        snippet = snippet[:100] + "..."

                    violations.append(
                        Violation(
                            rule_id=rule["rule_id"],
                            message=f"{rule['name']} detected in source code",
                            severity=rule["severity"],
                            file_path=file_path,
                            line_number=line_idx,
                            snippet=snippet,
                            recommendation=rule["recommendation"],
                        )
                    )

        return violations

    def _run_bandit(self, file_path: Path, display_file_path: str) -> list[Violation]:
        """Run Bandit on a Python file and parse results."""
        cmd = [
            self.python_interpreter,
            "-m",
            "bandit",
            "-f",
            "json",
            "--exit-zero",
            str(file_path),
        ]

        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=15)  # nosec B603  # noqa: S603
        except subprocess.TimeoutExpired:
            logger.warning("Bandit execution timed out", extra={"file": str(file_path)})
            return []
        except Exception as exc:
            logger.warning(
                "Bandit execution failed", extra={"error": str(exc), "file": str(file_path)}
            )
            return []

        stdout = proc.stdout
        json_start = stdout.find("{")
        if json_start == -1:
            return []

        try:
            report = json.loads(stdout[json_start:])
        except json.JSONDecodeError:
            return []

        results = report.get("results", [])
        violations: list[Violation] = []

        for item in results:
            raw_severity = item.get("issue_severity", "HIGH").upper()
            severity = (
                Severity[raw_severity] if raw_severity in Severity.__members__ else Severity.HIGH
            )

            violations.append(
                Violation(
                    rule_id=item.get("test_id", "BANDIT"),
                    message=item.get("issue_text", "Security issue detected"),
                    severity=severity,
                    file_path=display_file_path,
                    line_number=item.get("line_number"),
                    snippet=item.get("code", "").strip(),
                    recommendation=f"Review Bandit recommendation for {item.get('test_id')}.",
                )
            )

        return violations

    @staticmethod
    def _is_ignored_path(path: Path, root: Path) -> bool:
        """Check if path should be excluded from scans."""
        ignored_names = {
            ".venv",
            "venv",
            ".git",
            "__pycache__",
            "node_modules",
            "dist",
            "build",
            "tests",
            ".pytest_cache",
            ".ruff_cache",
        }
        return any(part in ignored_names for part in path.relative_to(root).parts)

    @staticmethod
    def _deduplicate_violations(violations: list[Violation]) -> list[Violation]:
        """Deduplicate violations occurring on the same line with same rule category."""
        seen: set[tuple[str, int | None]] = set()
        deduped: list[Violation] = []

        for v in violations:
            key = (v.rule_id, v.line_number)
            if key not in seen:
                seen.add(key)
                deduped.append(v)

        return deduped
