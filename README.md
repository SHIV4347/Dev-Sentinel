# DevSentinel

**AI Engineering Governance Platform**

DevSentinel is a governance and project intelligence layer that ensures AI coding agents follow proper software engineering standards, project architecture, security practices, documentation, reusable code patterns, and development workflows.

> DevSentinel is **not** another AI coding agent. It observes, validates, and guides the agents that write your code.

---

## What Problem Does DevSentinel Solve?

AI coding agents like Google Antigravity can write code at remarkable speed, but they operate without inherent knowledge of your project's architecture, standards, existing utilities, or security constraints. Left unchecked, they routinely:

- Duplicate existing utilities instead of reusing them
- Hardcode secrets and credentials
- Violate architectural boundaries
- Ignore established naming conventions and coding standards
- Introduce untested features
- Create unnecessary abstractions

DevSentinel acts as the engineering conscience for AI agents — enforcing the same standards a senior engineer would enforce in a code review, but at the point of code generation rather than after the fact.

---

## Core Capabilities (MVP)

| Module | Purpose |
|---|---|
| **Project Analyzer** | Understands repository structure, languages, frameworks, and dependencies |
| **Standards Engine** | Loads project-specific policies and evaluates code against them |
| **Agent Integration Layer** | Integrates with Antigravity hooks and rules mechanisms |
| **Reusable Code Registry** | Indexes shared components and identifies potential duplicates |
| **Documentation Manager** | Maintains project knowledge and detects stale documentation |
| **Compliance Reporter** | Surfaces violations with severity, context, and recommended corrections |

---

## Technology Stack

- **Backend**: Python 3.12+, FastAPI, Pydantic, Ruff, pytest, Bandit
- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Database**: SQLite (only where persistence is required)
- **AI Integration**: Google Antigravity (via hooks and rules mechanisms)

---

## Quick Start

> **Status**: Foundation phase. No runnable application yet.

See [docs/project/roadmap.md](docs/project/roadmap.md) for the implementation plan.

---

## Documentation

| Document | Purpose |
|---|---|
| [Architecture Overview](docs/architecture/system-overview.md) | System design and module responsibilities |
| [Backend Architecture](docs/architecture/backend-architecture.md) | API design, service structure, data flow |
| [Frontend Architecture](docs/architecture/frontend-architecture.md) | Component structure, state management |
| [Database Design](docs/architecture/database-design.md) | Schema and persistence decisions |
| [Architecture Decisions](docs/architecture/architecture-decisions.md) | ADR log |
| [Coding Standards](docs/standards/coding-standards.md) | Python and TypeScript conventions |
| [Security Standards](docs/standards/security-standards.md) | Security requirements and forbidden patterns |
| [Testing Standards](docs/standards/testing-standards.md) | Test structure and requirements |
| [Reusable Components](docs/standards/reusable-components.md) | Shared component registry |
| [Development Workflow](docs/workflows/development-workflow.md) | Step-by-step feature development process |
| [Requirements](docs/project/requirements.md) | Functional and non-functional requirements |
| [Roadmap](docs/project/roadmap.md) | Milestone plan |
| [Progress](docs/project/progress.md) | Current status |

---

## For AI Agents

Before making any changes to this repository, read:

1. `AGENTS.md` - Mandatory engineering rules for AI agents
2. `docs/context/project-context.md` - Project context summary
3. `docs/context/module-registry.md` - Existing modules and their responsibilities
4. `docs/standards/reusable-components.md` - Existing shared functionality

Failure to follow these steps results in violations of this project's own governance rules.

---

## License

Private. All rights reserved.
