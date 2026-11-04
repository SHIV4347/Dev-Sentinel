"""
DevSentinel Security Gate Hook for Google Antigravity.

Integrates with Antigravity PreToolUse / PostToolUse lifecycle hooks to intercept
file modifications and detect hardcoded secrets and security vulnerabilities.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

# Ensure backend directory is in sys.path
CURRENT_FILE = Path(__file__).resolve()
# Traverse up to locate repo root (containing backend/)
REPO_ROOT = CURRENT_FILE.parents[5] if len(CURRENT_FILE.parents) >= 6 else CURRENT_FILE.parents[4]
for parent in CURRENT_FILE.parents:
    if (parent / "backend" / "devsentinel").exists():
        REPO_ROOT = parent
        break

BACKEND_DIR = REPO_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Find venv python interpreter if available
VENV_PYTHON = (
    BACKEND_DIR
    / ".venv"
    / ("Scripts" if os.name == "nt" else "bin")
    / ("python.exe" if os.name == "nt" else "python")
)
PYTHON_INTERPRETER = str(VENV_PYTHON) if VENV_PYTHON.exists() else sys.executable

from devsentinel.core.logging import get_logger
from devsentinel.modules.analyzer.models import Severity, Violation
from devsentinel.modules.analyzer.service import SecurityAnalyzer

logger = get_logger("devsentinel.hooks.security_gate")


def format_violation_report(violations: list[Violation], target_file: str) -> str:
    """Format violations into a developer-facing alert message."""
    lines = [
        f"DevSentinel Security Gate BLOCKED write to '{target_file}':",
        f"Detected {len(violations)} security violation(s):",
    ]
    for idx, v in enumerate(violations, start=1):
        lines.append(f"  {idx}. [{v.rule_id} - {v.severity.value}] {v.message}")
        if v.line_number:
            lines.append(f"     Line: {v.line_number}")
        if v.snippet:
            lines.append(f"     Snippet: {v.snippet}")
        if v.recommendation:
            lines.append(f"     Recommendation: {v.recommendation}")

    lines.append("\nPlease remove hardcoded credentials before saving.")
    return "\n".join(lines)


def log_audit_event(
    event_type: str,
    target_file: str,
    violations: list[Violation],
    decision: str,
) -> None:
    """Append structured audit entry to .agents/security_gate_audit.log or custom path."""
    try:
        custom_log = os.environ.get("DEVSENTINEL_AUDIT_LOG_PATH")
        if custom_log:
            audit_log = Path(custom_log)
            audit_log.parent.mkdir(parents=True, exist_ok=True)
        else:
            audit_dir = REPO_ROOT / ".agents"
            audit_dir.mkdir(parents=True, exist_ok=True)
            audit_log = audit_dir / "security_gate_audit.log"

        entry = {
            "timestamp": datetime.now(UTC).isoformat(),
            "event_type": event_type,
            "target_file": target_file,
            "decision": decision,
            "violations_count": len(violations),
            "violations": [v.model_dump() for v in violations],
        }
        with audit_log.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entry) + "\n")
    except Exception as exc:
        logger.warning("Failed to write security gate audit log", extra={"error": str(exc)})


def process_hook_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """
    Process Antigravity hook payload from stdin.

    Handles PreToolUse (returns decision: deny/allow) and PostToolUse (returns {}).
    """
    analyzer = SecurityAnalyzer(python_interpreter=PYTHON_INTERPRETER)
    tool_call = payload.get("toolCall", {})
    tool_call.get("name", "")
    args = tool_call.get("args", {})

    target_file = args.get("TargetFile", "")
    code_content = args.get("CodeContent") or args.get("ReplacementContent")

    is_pre_tool_use = "toolCall" in payload and "error" not in payload and "decision" not in payload

    violations: list[Violation] = []

    # If code content is provided in args, scan it directly
    if code_content is not None and isinstance(code_content, str):
        violations = analyzer.scan_code(code_content, file_path=target_file or "<buffer>")
    elif target_file and Path(target_file).is_file():
        violations = analyzer.scan_file(Path(target_file))

    # Filter for blocking violations (HIGH or CRITICAL)
    blocking_violations = [
        v for v in violations if v.severity in (Severity.CRITICAL, Severity.HIGH)
    ]

    # Handle PreToolUse contract
    if is_pre_tool_use:
        if blocking_violations:
            reason = format_violation_report(blocking_violations, target_file)
            log_audit_event("PreToolUse", target_file, blocking_violations, "deny")
            return {
                "decision": "deny",
                "reason": reason,
            }
        log_audit_event("PreToolUse", target_file, [], "allow")
        return {"decision": "allow"}

    # Handle PostToolUse contract: must output empty dict {}
    if blocking_violations:
        log_audit_event("PostToolUse", target_file, blocking_violations, "logged_violation")
    return {}


def main() -> None:
    """CLI and stdin entrypoint for security gate hook."""
    parser = argparse.ArgumentParser(description="DevSentinel Security Gate Hook")
    parser.add_argument("--file", type=str, help="Scan a file directly")
    parser.add_argument("--json", action="store_true", help="Output JSON results")
    args = parser.parse_args()

    analyzer = SecurityAnalyzer(python_interpreter=PYTHON_INTERPRETER)

    if args.file:
        violations = analyzer.scan_file(Path(args.file))
        if args.json:
            result = [v.model_dump() for v in violations]
            print(json.dumps(result, indent=2))
        else:
            if violations:
                print(format_violation_report(violations, args.file))
                sys.exit(1)
            else:
                print(f"DevSentinel Security Gate: No violations found in {args.file}")
                sys.exit(0)
        return

    # Stdin hook mode
    raw_input = sys.stdin.read().strip()
    if not raw_input:
        # No input provided, return allow/empty
        print(json.dumps({"decision": "allow"}))
        return

    try:
        payload = json.loads(raw_input)
    except json.JSONDecodeError:
        # Invalid JSON, return allow so we don't break agent execution on malformed input
        print(json.dumps({"decision": "allow"}))
        return

    result = process_hook_payload(payload)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
