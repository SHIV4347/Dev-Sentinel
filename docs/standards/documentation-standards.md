# Documentation Standards — DevSentinel

---

## Purpose

Documentation in DevSentinel serves as the project's shared memory. It enables:
- New developers (human or AI) to understand the system without reading all source code.
- AI agents to make context-efficient decisions.
- Reviewers to evaluate changes against documented decisions.

---

## What Must Be Documented

| Element | Location |
|---|---|
| Significant architectural decision | `docs/architecture/architecture-decisions.md` |
| New module or service | `docs/context/module-registry.md` |
| New shared component or utility | `docs/standards/reusable-components.md` |
| Dependency addition | `docs/context/dependency-map.md` + ADR if significant |
| Completed feature or milestone | `docs/project/progress.md` |
| Breaking change | `docs/project/changelog.md` |
| Public API change | Inline docstring + `docs/architecture/backend-architecture.md` |

---

## Documentation Quality Standards

- **Be specific.** Avoid vague statements like "handles errors" — say what errors and how.
- **Be accurate.** Do not describe planned features as implemented.
- **Be concise.** Long documents are not read. Prefer structured sections over prose.
- **Be current.** Outdated documentation is worse than no documentation — it misleads.

---

## Docstring Requirements (Python)

All public functions and classes must have docstrings.

```python
def resolve_safe_path(workspace: Path, user_path: str) -> Path:
    """
    Resolve a user-provided path and ensure it is within the workspace boundary.

    Args:
        workspace: The absolute path of the permitted workspace root.
        user_path: A relative or absolute path string from an external source.

    Returns:
        The resolved absolute Path if it is within the workspace.

    Raises:
        ValidationError: If the resolved path escapes the workspace boundary.
    """
```

Private helper functions (prefixed with `_`) require a single-line docstring if their purpose is not immediately obvious.

---

## Module README Files

Each backend module directory (`modules/*/`) should contain a `README.md` (added when the module is first implemented) explaining:
- Module purpose
- Key public functions or classes
- Dependencies on other modules
- Known limitations

---

## Keeping Documentation Honest

Mark unimplemented features explicitly:

> **Status**: Planned, not yet implemented.

Mark assumptions:

> **Assumption**: This assumes the workspace path is an absolute path provided by Antigravity's hook payload.

Mark open questions:

> **Open**: Long-term retention policy for analysis runs not yet decided.

Do not write documentation that makes the system appear more complete than it is.
