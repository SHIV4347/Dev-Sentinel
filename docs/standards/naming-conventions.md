# Naming Conventions — DevSentinel

See `docs/standards/coding-standards.md` for the full naming convention reference.

This document provides a quick summary and any project-specific additions.

---

## Quick Reference

| Element | Convention | Example |
|---|---|---|
| Python module/file | `snake_case` | `policy_loader.py` |
| Python function | `snake_case` | `analyze_workspace()` |
| Python class | `PascalCase` | `ViolationResult` |
| Python constant | `SCREAMING_SNAKE_CASE` | `MAX_VIOLATIONS` |
| Python type alias | `PascalCase` | `ViolationList` |
| TypeScript file (component) | `PascalCase` | `ViolationCard.tsx` |
| TypeScript file (utility) | `camelCase` | `formatTimestamp.ts` |
| TypeScript component | `PascalCase` | `ViolationCard` |
| TypeScript hook | `camelCase`, `use` prefix | `useViolations` |
| TypeScript constant | `SCREAMING_SNAKE_CASE` | `MAX_PAGE_SIZE` |
| TypeScript type/interface | `PascalCase` | `ViolationItem` |
| REST API route segment | `kebab-case` | `/analysis-runs` |
| Database table | `snake_case` | `analysis_runs` |
| Database column | `snake_case` | `created_at` |
| Documentation file | `kebab-case` | `backend-architecture.md` |
| Environment variable | `SCREAMING_SNAKE_CASE` | `DEVSENTINEL_WORKSPACE_ROOT` |

---

## DevSentinel-Specific Naming Patterns

### Module names

Backend domain modules follow the pattern: `noun` or `noun_noun` (no verbs).
- `standards` (not `check_standards`)
- `registry` (not `manage_registry`)
- `reporter` (not `report_violations`)

### Violation rule IDs

Rule IDs use dot-separated hierarchical naming:
```
security.hardcoded_secret
security.path_traversal
standards.missing_type_annotation
architecture.circular_dependency
documentation.missing_docstring
```

### Hook script names

Hook script filenames describe the governance action they perform:
```
security_gate.py
standards_reminder.py
architecture_check.py
```

---

## Prohibited Names

- Single-letter variables except for loop indices (`i`, `j`, `k`) and standard math notation.
- Names that shadow Python built-ins (`list`, `type`, `id`, `input`, `filter`).
- Abbreviations that are not universally understood (`mgr`, `proc`, `obj`, `val`).
- Generic names that carry no information (`data`, `info`, `result`, `stuff`, `thing`).

Acceptable short names in limited scope:
- `e` for exception in an `except` block
- `f` for file in a `with open(...)` block
- `i`, `j` for loop indices only
