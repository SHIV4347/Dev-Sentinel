# Backend Architecture — DevSentinel

## Framework and Runtime

- **Language**: Python 3.12+
- **Framework**: FastAPI
- **Data Validation**: Pydantic v2
- **Linter/Formatter**: Ruff
- **Testing**: pytest
- **Security Analysis**: Bandit
- **Dependency Management**: pip + virtual environment

---

## Directory Structure

```
backend/
├── devsentinel/
│   ├── __init__.py
│   ├── core/                    # Cross-cutting shared utilities
│   │   ├── config.py            # Configuration management (env vars)
│   │   ├── logging.py           # Structured JSON logger setup
│   │   ├── exceptions.py        # Custom exception types
│   │   ├── responses.py         # Standard API response builders
│   │   ├── validators.py        # Shared input validation helpers
│   │   └── pagination.py        # Shared pagination logic
│   │
│   ├── modules/                 # Domain modules
│   │   ├── analyzer/            # Project Analyzer
│   │   │   ├── service.py       # Analyzer business logic
│   │   │   ├── models.py        # Pydantic models for analyzer domain
│   │   │   └── repository.py    # Data persistence for analyzer results
│   │   │
│   │   ├── standards/           # Standards Engine
│   │   │   ├── service.py
│   │   │   ├── models.py
│   │   │   ├── policy_loader.py # Loads YAML/JSON policy files
│   │   │   └── evaluators/      # Individual rule evaluators
│   │   │
│   │   ├── registry/            # Reusable Code Registry
│   │   │   ├── service.py
│   │   │   └── models.py
│   │   │
│   │   ├── docs_manager/        # Documentation Manager
│   │   │   ├── service.py
│   │   │   └── models.py
│   │   │
│   │   └── reporter/            # Compliance Reporter
│   │       ├── service.py
│   │       └── models.py
│   │
│   ├── api/                     # FastAPI routers
│   │   ├── main.py              # App factory and router registration
│   │   ├── health.py            # /health endpoint
│   │   ├── analyzer.py          # /analyze endpoints
│   │   ├── violations.py        # /violations endpoints
│   │   └── registry.py          # /registry endpoints
│   │
│   └── integrations/            # Agent platform integrations
│       └── antigravity/
│           ├── hooks/           # Hook handler scripts (standalone executables)
│           │   ├── security_gate.py
│           │   └── standards_reminder.py
│           └── README.md        # Integration-specific notes
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── conftest.py
│
├── pyproject.toml               # Project metadata + tool config
├── requirements.txt             # Runtime dependencies
├── requirements-dev.txt         # Dev/test dependencies
└── .env.example                 # Template for required env vars
```

---

## Layered Architecture

```
HTTP Request
    |
    v
[API Layer]          (FastAPI routers in api/)
    |                - Handle HTTP contracts only
    |                - Validate requests via Pydantic
    |                - Return standardized responses via core/responses.py
    v
[Service Layer]      (modules/*/service.py)
    |                - Implement all business logic
    |                - Orchestrate between components
    |                - Contain no FastAPI-specific types
    v
[Repository Layer]   (modules/*/repository.py, only where persistence needed)
    |                - Handle all database interactions
    |                - Return domain model objects, not raw DB rows
    v
[Core Layer]         (core/)
                     - Cross-cutting: logging, config, exceptions, responses
```

**Dependency rule**: Upper layers may use lower layers, never the reverse. No circular imports.

---

## API Response Contract

All API responses use a shared response wrapper from `core/responses.py`.

**Success response:**
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "request_id": "uuid",
    "timestamp": "ISO8601"
  }
}
```

**Error response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "details": [ ... ]
  },
  "meta": {
    "request_id": "uuid",
    "timestamp": "ISO8601"
  }
}
```

All API errors must use these types (defined in `core/exceptions.py`):
- `DevSentinelError` (base)
- `ValidationError`
- `PolicyViolationError`
- `AnalysisError`
- `NotFoundError`
- `ConfigurationError`

---

## Configuration Management

Configuration is loaded exclusively from environment variables. `.env` files are supported via `python-dotenv` for local development.

```python
# core/config.py pattern
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "DevSentinel"
    log_level: str = "INFO"
    workspace_root: Path = Path(".")
    # ... additional settings

    class Config:
        env_file = ".env"
```

No configuration values are hardcoded. Sensitive values (future API keys, etc.) must be supplied via environment variables exclusively.

---

## Logging

All logging uses Python's `logging` module configured for structured JSON output.

```python
# Usage in service functions
logger = get_logger(__name__)
logger.info("Analyzing project", extra={"workspace": str(workspace_path)})
```

Log levels:
- `DEBUG`: Diagnostic information for development
- `INFO`: Normal operational events
- `WARNING`: Unexpected situations that do not cause failure
- `ERROR`: Failures that affect a single operation
- `CRITICAL`: Failures that require immediate attention

Never use `print()` for application logging.

---

## Hook Scripts

Antigravity hook scripts in `integrations/antigravity/hooks/` are standalone Python executables.

They must:
- Read JSON from stdin
- Perform their governance check
- Write JSON to stdout
- Exit cleanly within the configured timeout (default 30 seconds)
- Never depend on FastAPI or the HTTP server being running

They are designed to run in the same Python virtual environment as the main application.

---

## Planned Endpoints (MVP)

| Method | Path | Purpose |
|---|---|---|
| GET | /health | Health check |
| POST | /analyze | Analyze a project workspace |
| GET | /violations | List current violations |
| GET | /registry | List registered shared components |
| POST | /registry/scan | Scan workspace and update registry |

Endpoint definitions will be finalized as modules are implemented. This list reflects initial planning only.
