"""
DevSentinel Standards & Documentation Reminder Hook for Google Antigravity.

Executes as a PreInvocation lifecycle hook to audit documentation freshness and
inject ephemeral reminders into the model loop whenever architectural documentation
lags behind active source code.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

# Ensure backend directory is in sys.path
CURRENT_FILE = Path(__file__).resolve()
REPO_ROOT = CURRENT_FILE.parents[5] if len(CURRENT_FILE.parents) >= 6 else CURRENT_FILE.parents[4]
for parent in CURRENT_FILE.parents:
    if (parent / "backend" / "devsentinel").exists():
        REPO_ROOT = parent
        break

BACKEND_DIR = REPO_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from devsentinel.core.logging import get_logger
from devsentinel.modules.docs_manager.models import DocFreshnessStatus
from devsentinel.modules.docs_manager.service import DocumentationManager

logger = get_logger("devsentinel.hooks.standards_reminder")


def evaluate_docs_health(workspace_root: Path | str | None = None) -> dict[str, Any]:
    """
    Run documentation audit and generate PreInvocation injectSteps if lag detected.

    Returns:
        JSON object conforming to Antigravity PreInvocation output contract.
    """
    root = Path(workspace_root) if workspace_root else REPO_ROOT
    manager = DocumentationManager()

    try:
        audit_result = manager.audit_workspace(root)
    except Exception as exc:
        logger.warning("Standards reminder failed to audit workspace", extra={"error": str(exc)})
        return {"injectSteps": []}

    stale_items = [i for i in audit_result.items if i.status == DocFreshnessStatus.STALE]
    missing_items = [i for i in audit_result.items if i.status == DocFreshnessStatus.MISSING]

    warnings: list[str] = []

    if stale_items:
        stale_desc = ", ".join(f"'{item.doc_path}'" for item in stale_items[:3])
        warnings.append(
            f"⚠️ Stale Documentation Detected: {stale_desc} lags behind recent code changes."
        )

    if missing_items:
        missing_desc = ", ".join(f"'{item.doc_path}'" for item in missing_items[:2])
        warnings.append(f"⚠️ Missing Documentation: {missing_desc} is expected but not found.")

    if not audit_result.changelog_updated:
        warnings.append(
            "⚠️ Changelog Notice: Source code has changed. Please update 'docs/project/changelog.md'."
        )

    if not warnings:
        return {"injectSteps": []}

    message_body = (
        "DevSentinel Governance Reminder:\n"
        + "\n".join(f"- {w}" for w in warnings)
        + "\n\nMandatory rule (AGENTS.md): Documentation must be updated before completing tasks."
    )

    return {
        "injectSteps": [
            {
                "ephemeralMessage": message_body,
            }
        ]
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="DevSentinel Standards Reminder Hook")
    parser.add_argument("--workspace", type=str, help="Target workspace root")
    parser.add_argument("--audit", action="store_true", help="Directly execute audit")
    args = parser.parse_args()

    if args.audit:
        result = evaluate_docs_health(workspace_root=args.workspace)
        print(json.dumps(result, indent=2))
        sys.exit(0)

    # Read stdin if piped
    if not sys.stdin.isatty():
        try:
            raw_input = sys.stdin.read()
            if raw_input.strip():
                json.loads(raw_input)
        except Exception as exc:
            logger.debug(
                "Failed to parse stdin payload in standards reminder", extra={"error": str(exc)}
            )

    result = evaluate_docs_health(workspace_root=args.workspace)
    print(json.dumps(result))
    sys.exit(0)


if __name__ == "__main__":
    main()
