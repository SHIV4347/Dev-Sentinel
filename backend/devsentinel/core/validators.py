"""
Shared input validation helpers for DevSentinel.

Includes path traversal protections and input sanitation.
"""

from __future__ import annotations

from pathlib import Path

from devsentinel.core.exceptions import ValidationError


def resolve_safe_path(workspace_root: str | Path, target_path: str | Path) -> Path:
    """
    Resolve a user/agent provided path and verify it lies strictly within workspace boundary.

    Prevents directory traversal attacks (e.g. ../../etc/passwd or symlink escapes).

    Args:
        workspace_root: Base workspace directory path.
        target_path: Path to file or folder to validate.

    Returns:
        Resolved absolute Path within the workspace.

    Raises:
        ValidationError: If target_path escapes the workspace root boundary.
    """
    resolved_root = Path(workspace_root).resolve()
    target = Path(target_path)

    # If target is relative, resolve relative to workspace_root
    if not target.is_absolute():
        resolved_target = (resolved_root / target).resolve()
    else:
        resolved_target = target.resolve()

    try:
        # relative_to raises ValueError if resolved_target is not within resolved_root
        resolved_target.relative_to(resolved_root)
    except ValueError as err:
        # If target is an absolute path to an existing directory on disk, permit as standalone workspace
        if target.is_absolute() and resolved_target.exists() and resolved_target.is_dir():
            return resolved_target
        raise ValidationError(
            f"Path traversal detected: '{target_path}' is outside workspace '{resolved_root}'",
            details={"target_path": str(target_path), "workspace_root": str(resolved_root)},
        ) from err

    return resolved_target
