# Dependency Map — DevSentinel

This document lists all external dependencies and the rationale for their inclusion.

**Before adding a new dependency, check this document.** If an existing dependency already provides the capability you need, use it.

To add a new dependency:
1. Verify no existing dependency covers the use case.
2. Document the justification here.
3. Record the decision in `docs/architecture/architecture-decisions.md` if significant.

---

## Backend Dependencies

### Runtime

| Package | Version | Purpose | Justification |
|---|---|---|---|
| `fastapi` | Latest stable | HTTP API framework | Specified in tech stack; fast, modern, Pydantic-native |
| `pydantic` | v2.x | Data validation and settings | Specified in tech stack; FastAPI-native |
| `pydantic-settings` | Latest | Configuration from env vars | Pydantic v2 way to handle BaseSettings |
| `uvicorn` | Latest stable | ASGI server | Standard FastAPI server |
| `pyyaml` | Latest stable | Load policy YAML files | Specified in tech stack |
| `python-dotenv` | Latest | `.env` file loading for local dev | Lightweight; avoids manual env setup |
| `bandit` | Latest stable | Python security static analysis | Specified in tech stack; core to security gate PoC |

### Development

| Package | Version | Purpose |
|---|---|---|
| `ruff` | Latest stable | Linting and formatting |
| `pytest` | Latest stable | Test framework |
| `pytest-cov` | Latest stable | Coverage reporting |
| `httpx` | Latest stable | Async HTTP client for FastAPI test client |

### Not Yet Added (Deferred)

| Package | Reason deferred |
|---|---|
| `sqlalchemy` | Not needed until a feature requires persistence |
| `alembic` | Not needed until sqlalchemy is added |
| `redis` | No concrete requirement |
| `celery` | No concurrent task requirement |

---

## Frontend Dependencies

### Runtime

| Package | Purpose | Justification |
|---|---|---|
| `react` + `react-dom` | UI framework | Specified in tech stack |
| `typescript` | Type safety | Specified in tech stack |
| `vite` | Build tool | Specified in tech stack |
| `tailwindcss` | Styling | Specified in tech stack |
| `axios` | HTTP client | Standard; simpler than fetch for interceptors |
| `@tanstack/react-query` | Server state management | Best-in-class for async data fetching in React |
| `react-router-dom` | Client-side routing | Standard React routing library |

### Development

| Package | Purpose |
|---|---|
| `vitest` | Unit testing |
| `@testing-library/react` | Component testing |
| `@testing-library/user-event` | User interaction testing |

### Not Added (Avoided)

| Package | Reason avoided |
|---|---|
| `redux` / `zustand` | Not needed; React Query + Context is sufficient for MVP |
| `lodash` | Prefer native JavaScript utilities for MVP |
| `moment` / `date-fns` | Avoid until date formatting complexity justifies it |

---

## Constraints

- Do not add Redis, Celery, LangGraph, microservices, or a vector database without a reviewed concrete requirement.
- Do not add paid API SDKs (OpenAI, Anthropic, etc.) in MVP.
- Prefer packages in active maintenance with clear security disclosure policies.
- Run `pip audit` and `npm audit` in CI to detect known vulnerabilities.
