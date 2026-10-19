# Git Workflow — DevSentinel

---

## Branch Strategy

DevSentinel uses a simplified trunk-based development model.

```
main                       <- Production-ready code; protected branch
  └── feature/<name>       <- Feature branches; short-lived
  └── fix/<name>           <- Bug fix branches
  └── docs/<name>          <- Documentation-only branches
  └── security/<name>      <- Security fix branches (may be private)
  └── refactor/<name>      <- Refactoring branches
```

### Rules

- `main` is the single source of truth.
- No direct commits to `main`.
- All work happens on a branch and merges via pull request.
- Feature branches must be short-lived (days, not weeks).
- Delete branches after merge.

---

## Branch Naming

```
feature/secret-detection-hook
feature/project-analyzer-file-scanner
fix/hook-script-stdin-parsing
docs/update-architecture-decisions
security/path-traversal-fix
refactor/core-response-builder
```

---

## Commit Conventions

Use Conventional Commits format:

```
<type>(<scope>): <short description in imperative mood>

[optional body — explain WHY, not what]

[optional footer — breaking changes, issue references]
```

### Types

| Type | When to use |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `refactor` | Code refactoring, no behavior change |
| `test` | Test additions or corrections |
| `chore` | Build, CI, dependency updates |
| `security` | Security fix |
| `perf` | Performance improvement |

### Examples

```
feat(hooks): implement PostToolUse security gate for Python file writes
fix(validators): handle absolute paths in resolve_safe_path
docs(standards): add examples to reusable-components registry
security(api): sanitize file paths in analyze endpoint
test(hooks): add regression test for path traversal in security gate
chore(ci): add Bandit scan to GitHub Actions workflow
```

---

## Pull Request Process

1. Ensure all tests pass locally before opening a PR.
2. Ensure Ruff, Bandit, and TypeScript checks pass.
3. Fill in the PR description:
   - What does this change do?
   - Why is it needed?
   - Files changed.
   - Tests added or modified.
   - Documentation updated.
4. Request review.
5. Address review feedback before merging.

---

## .gitignore Requirements

The `.gitignore` must always include:

```
# Environment and secrets
.env
.env.*
!.env.example

# Virtual environment
.venv/
venv/
__pycache__/
*.pyc

# Build artifacts
dist/
build/
*.egg-info/
node_modules/
frontend/dist/

# Test and coverage artifacts
.pytest_cache/
htmlcov/
.coverage
bandit-report.json

# Credentials
*.pem
*.key
*.p12
secrets/

# IDE files (personal preference, not enforced globally)
.vscode/settings.json
```
