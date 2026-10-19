# Architecture Decision Records — DevSentinel

This document records significant architectural decisions made during DevSentinel development.

Each decision documents the context, options considered, chosen approach, rationale, and known trade-offs.

---

## ADR-001: Local-First Execution Model for MVP

**Date**: 2026-10-19
**Status**: Accepted

### Context
DevSentinel needs to integrate with an AI coding agent (Antigravity) to perform governance checks. The question is whether this integration should happen locally (on the developer machine) or via a remote service.

### Options Considered
1. **Local process**: Governance scripts run on the developer machine in the same environment.
2. **Cloud service**: Governance checks are sent to a remote API for evaluation.
3. **CI/CD only**: Governance checks only run in CI pipelines, not during development.

### Decision
Local process for MVP.

### Rationale
- Antigravity hooks execute shell commands locally; a local script is the simplest compatible mechanism.
- No network latency or availability concerns.
- No cloud infrastructure to provision or secure.
- Developer can run DevSentinel without internet access.
- Avoids sending potentially sensitive code to an external service.

### Trade-offs
- Cannot aggregate data across multiple developers or projects without additional infrastructure.
- Governance checks run with the developer's local permissions.
- Requires Python to be installed locally.

---

## ADR-002: Python Hook Scripts, Not FastAPI Server, for First PoC

**Date**: 2026-10-19
**Status**: Accepted

### Context
The first proof of concept is detecting a hardcoded secret in AI-generated code. We need to decide whether to implement this as:
1. A standalone Python script invoked by an Antigravity hook
2. A FastAPI server that a hook script calls via HTTP

### Decision
Standalone Python script for the first PoC.

### Rationale
- Antigravity hooks invoke shell commands and communicate via JSON stdin/stdout.
- A hook script calling a local HTTP server adds unnecessary complexity for a PoC.
- The PoC goal is to validate the hook integration mechanism, not the API architecture.
- A standalone script can be trivially tested without running a server.

### Consequence
The FastAPI server architecture is still the target for the full application. The hook script will be a thin integration layer that either runs analysis inline or calls the API when the server is running.

---

## ADR-003: SQLite as Initial Database

**Date**: 2026-10-19
**Status**: Accepted

### Context
DevSentinel needs persistence for analysis results and violation history. The options are no database (file-based), SQLite, or PostgreSQL.

### Decision
SQLite for MVP, introduced only when a feature genuinely requires persistence.

### Rationale
- Zero installation overhead.
- Built into Python standard library.
- Adequate for single-user local tooling.
- No persistence features are required in the first PoC.

### Migration Path
Replace the connection string and driver if PostgreSQL becomes necessary. Schema design will use SQLAlchemy Core to keep the SQL portable.

---

## ADR-004: Tailwind CSS for Frontend Styling

**Date**: 2026-10-19
**Status**: Accepted

### Context
The project brief specified React, TypeScript, and Vite. Styling must be chosen.

### Decision
Tailwind CSS.

### Rationale
- Specified in the project technology brief.
- Utility-first approach works well with component-based architecture.
- Consistent design tokens via Tailwind config.
- No custom CSS architecture decisions needed for MVP.

### Trade-offs
- Tailwind class strings in JSX can become verbose. Mitigate by extracting repeated patterns into component-level class constants.
- Global style customization is less flexible than CSS Modules for complex animations.

---

## ADR-005: No LLM API Integration in MVP

**Date**: 2026-10-19
**Status**: Accepted

### Context
It might be tempting to use an LLM API to perform more nuanced code review or generate recommendations. The project brief explicitly prohibits this for MVP.

### Decision
No LLM API integration in MVP. All analysis uses static analysis tools (Bandit, Python AST, Ruff) and rule-based evaluation.

### Rationale
- Adds cost, latency, and external dependency.
- Static analysis is sufficient to detect hardcoded secrets (first PoC goal).
- Keeps the governance layer deterministic and auditable.
- LLM-based analysis can be added in a later phase when the core static analysis pipeline is mature.

---

## Template for Future ADRs

```
## ADR-NNN: [Title]

**Date**: YYYY-MM-DD
**Status**: Proposed | Accepted | Superseded by ADR-NNN

### Context
[What situation or question prompted this decision?]

### Options Considered
[What alternatives were evaluated?]

### Decision
[What was decided?]

### Rationale
[Why was this chosen?]

### Trade-offs
[What are the known downsides or risks?]
```
