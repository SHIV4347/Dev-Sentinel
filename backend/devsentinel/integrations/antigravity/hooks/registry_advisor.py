"""
DevSentinel Registry Advisor Hook for Google Antigravity.

Executes as a PreInvocation lifecycle hook to proactively detect reusable utilities
and inject advisory context into the model's execution loop before it writes duplicate code.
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
from devsentinel.modules.registry.service import RegistryService

logger = get_logger("devsentinel.hooks.registry_advisor")


def advice_message_from_matches(query: str, matches: list[Any]) -> str:
    """Format matching registry components into a concise advisory prompt."""
    lines = [
        "DevSentinel Reusable Component Advisory:",
        f"Found {len(matches)} existing component(s) relevant to '{query}':",
    ]
    for idx, match in enumerate(matches[:5], start=1):
        entry = match.entry
        doc_snippet = f" — {entry.docstring.splitlines()[0]}" if entry.docstring else ""
        lines.append(
            f"  {idx}. {entry.name} ({entry.module_path}) [score: {match.score}]{doc_snippet}"
        )
        lines.append(f"     Signature: `{entry.signature}`")

    lines.append(
        "\nMandatory rule: Reuse or extend existing utilities before introducing new functions."
    )
    return "\n".join(lines)


def process_advisor_query(
    query: str,
    workspace_root: Path | str | None = None,
    service: RegistryService | None = None,
) -> dict[str, Any]:
    """
    Search registry for a query string and return PreInvocation injectSteps payload.

    Args:
        query: Query string or prompt keywords to search.
        workspace_root: Workspace root to index if catalog is empty.
        service: Optional injected RegistryService.

    Returns:
        Dictionary conforming to Antigravity PreInvocation output contract.
    """
    reg_service = service or RegistryService()

    # Index backend if catalog is empty
    if reg_service.count() == 0:
        target_root = Path(workspace_root) if workspace_root else REPO_ROOT
        try:
            reg_service.index_workspace(target_root)
        except Exception as exc:
            logger.warning("Advisor failed to auto-index workspace", extra={"error": str(exc)})

    matches = reg_service.search(query, limit=5)
    # Only advise if high confidence match (score >= 5.0)
    high_conf = [m for m in matches if m.score >= 5.0]

    if not high_conf:
        return {"injectSteps": []}

    advisory_text = advice_message_from_matches(query, high_conf)
    return {
        "injectSteps": [
            {
                "ephemeralMessage": advisory_text,
            }
        ]
    }


def process_hook_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """
    Process Antigravity PreInvocation hook payload from stdin.

    Inspects prompt, user messages, or query parameters.
    """
    # Extract query from payload if provided
    query = payload.get("query", "")
    if not query:
        # Check for message or prompt in payload
        messages = payload.get("messages", [])
        if messages and isinstance(messages, list):
            last_msg = messages[-1]
            if isinstance(last_msg, dict):
                query = last_msg.get("content", "")
            elif isinstance(last_msg, str):
                query = last_msg

    if not query:
        return {"injectSteps": []}

    return process_advisor_query(query)


def main() -> None:
    """CLI entrypoint for standalone execution or Antigravity hook integration."""
    parser = argparse.ArgumentParser(description="DevSentinel Registry Advisor Hook")
    parser.add_argument("--query", type=str, help="Search query or keyword")
    parser.add_argument("--workspace", type=str, help="Target workspace root")
    args = parser.parse_args()

    if args.query:
        result = process_advisor_query(args.query, workspace_root=args.workspace)
        print(json.dumps(result, indent=2))
        sys.exit(0)

    # Read payload from stdin if no CLI flags
    try:
        raw_input = sys.stdin.read()
        if not raw_input.strip():
            print(json.dumps({"injectSteps": []}))
            sys.exit(0)
        payload = json.loads(raw_input)
    except Exception as exc:
        logger.error("Failed to parse stdin JSON payload", extra={"error": str(exc)})
        print(json.dumps({"injectSteps": []}))
        sys.exit(0)

    result = process_hook_payload(payload)
    print(json.dumps(result))
    sys.exit(0)


if __name__ == "__main__":
    main()
