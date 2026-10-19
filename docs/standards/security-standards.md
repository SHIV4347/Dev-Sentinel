# Security Standards — DevSentinel

Security standards for DevSentinel are especially important because this system analyzes external code repositories and integrates with AI coding agents. Violations of these standards in DevSentinel itself would undermine its credibility as a governance tool.

---

## Hard Rules (Non-Negotiable)

The following are prohibited without exception. There are no workarounds for these rules.

### 1. No Hardcoded Secrets

Never embed API keys, passwords, tokens, database credentials, or any sensitive value directly in source code, configuration files committed to version control, or documentation.

```python
# PROHIBITED
API_KEY = "sk-live-abc123..."
DATABASE_URL = "postgresql://admin:password@localhost/devsentinel"

# CORRECT
import os
API_KEY = os.environ["DEVSENTINEL_API_KEY"]
DATABASE_URL = os.environ["DATABASE_URL"]
```

All environment variables must be documented in `.env.example` with placeholder values.

### 2. No Credential Commits

`.env` files, credential files, private keys, and certificates must be listed in `.gitignore` and never committed.

`.gitignore` must include:
```
.env
*.pem
*.key
*.p12
*.pfx
secrets/
```

### 3. Validate All External Inputs

All data that arrives from outside the application boundary (HTTP requests, file reads, hook stdin, environment variables) must be validated before use.

For HTTP APIs: Use Pydantic models at the request boundary. Do not access `request.body` directly.

For file paths provided externally: Apply path traversal protection (see below).

For hook stdin: Parse and validate the JSON schema before processing.

### 4. Path Traversal Protection

DevSentinel reads and analyzes files from a workspace directory. File paths provided in requests or hook payloads must be validated to ensure they resolve within the permitted workspace boundary.

```python
# Required pattern for all file path inputs
from pathlib import Path

def resolve_safe_path(workspace: Path, user_path: str) -> Path:
    """Resolve a user-provided path within the workspace boundary."""
    resolved = (workspace / user_path).resolve()
    if not str(resolved).startswith(str(workspace.resolve())):
        raise ValidationError(f"Path escapes workspace boundary: {user_path}")
    return resolved
```

This function must be used whenever a file path is received from an external source.

### 5. No Arbitrary Command Execution from External Input

DevSentinel must never execute shell commands constructed from user-provided input without explicit allowlisting and sandboxing.

Bandit rule `B603` (subprocess without shell=False) and `B607` (start process with partial path) are enforced.

If a hook script needs to run an external tool (e.g., `bandit`, `ruff`), use explicit absolute paths or resolve the tool path from the virtual environment:

```python
# Correct
import subprocess
import sys

bandit_path = Path(sys.executable).parent / "bandit"
result = subprocess.run(
    [str(bandit_path), "-r", str(target_file), "-f", "json"],
    capture_output=True, text=True, timeout=30
)

# Prohibited
os.system(f"bandit {user_provided_path}")
```

### 6. Least-Privilege Principle

- Hook scripts must only read files they need for their specific check.
- The application must not request or cache permissions beyond the current operation.
- DevSentinel must not modify, rename, or delete files outside the workspace root.
- Destructive operations (if any) require explicit user confirmation before execution.

---

## Bandit Configuration

Bandit is run as part of the CI pipeline and as a post-write hook for Python files.

```toml
# pyproject.toml
[tool.bandit]
exclude_dirs = ["tests", ".venv"]
skips = []  # No skips by default; document any skip with justification
```

All Bandit findings of severity HIGH or CRITICAL are treated as CI failures.

MEDIUM severity findings must be reviewed; suppressions require an inline comment with justification:

```python
result = subprocess.run(cmd, shell=False)  # noqa: S603 - shell=False explicitly set, cmd is allowlisted
```

---

## Dependency Security

- Keep dependencies up to date.
- Run `pip audit` or `safety check` on `requirements.txt` as part of CI.
- Do not add dependencies with known critical vulnerabilities.
- Prefer well-maintained libraries with clear security disclosure policies.

---

## CORS and API Security

For the FastAPI application (when implemented):

- Allow only the expected frontend origin in CORS configuration.
- Do not use `allow_origins=["*"]` in production configuration.
- Input validation is enforced at the API boundary via Pydantic; do not trust any field.

---

## Logging Security

- Never log secret values, credentials, or sensitive file contents.
- Log sanitized versions of file paths when necessary (workspace-relative paths preferred).
- Do not log raw hook stdin payloads if they contain file content.

---

## Incident Response (Known Violations in This Codebase)

If a security violation is found in DevSentinel's own code:

1. Immediately record the violation in `docs/project/changelog.md` under the date it was discovered.
2. Apply a fix before the next commit.
3. Add a regression test to prevent recurrence.
4. If a secret was committed to version control, rotate the credential immediately — git history must be treated as compromised.
