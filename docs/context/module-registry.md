# Module Registry — DevSentinel

This registry maps each module to its responsibilities, location, public interface, and implementation status.

**Before creating a new module or adding to an existing one, verify here that your changes are consistent with the module's defined responsibility.**

---

## Backend Modules

### `devsentinel.core`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/core/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Cross-cutting concerns shared across all modules |
| **Contains** | `config.py`, `logging.py`, `exceptions.py`, `responses.py`, `validators.py`, `pagination.py` |
| **Depends on** | No other DevSentinel modules |
| **Used by** | All other modules |
| **Do not add** | Business logic; domain models; module-specific code |

### `devsentinel.modules.analyzer`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/modules/analyzer/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Analyze a workspace directory to understand its structure, languages, frameworks, and dependencies |
| **Key outputs** | `AnalysisResult` — workspace summary object |
| **Depends on** | `devsentinel.core` |
| **Used by** | API layer, hook scripts |
| **Do not add** | Policy evaluation logic; registry indexing; UI code |

### `devsentinel.modules.standards`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/modules/standards/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Load policy YAML files and evaluate source code against them, producing `Violation` objects |
| **Key outputs** | `List[Violation]` |
| **Depends on** | `devsentinel.core` |
| **Used by** | API layer, hook scripts |
| **Do not add** | Project structure analysis; registry indexing; UI code |

### `devsentinel.modules.registry`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/modules/registry/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Index public Python functions, classes, and shared utilities from a workspace using AST parsing |
| **Key outputs** | `List[RegistryEntry]` |
| **Depends on** | `devsentinel.core` |
| **Used by** | API layer, PreInvocation hooks |
| **Do not add** | Policy evaluation; project structure analysis; UI code |

### `devsentinel.modules.docs_manager`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/modules/docs_manager/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Track documentation freshness, detect code-doc timestamp lag, audit changelog currency, and bootstrap multi-project governance |
| **Key outputs** | `WorkspaceDocAuditResult`, `ProjectInitResponse` |
| **Contains** | `models.py`, `service.py` (`DocumentationManager`), `regulator.py` (`MultiProjectRegulator`) |
| **Depends on** | `devsentinel.core` |
| **Used by** | API layer (`GET /docs/audit`, `POST /docs/init`), PreInvocation hooks |
| **Do not add** | UI rendering logic; AST indexing |

### `devsentinel.modules.multi_agent`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/modules/multi_agent/` |
| **Status** | Implemented: 2026-10-21 |
| **Responsibility** | Universal multi-agent governance generator across Antigravity, Claude Code, Cursor, Copilot, and GitHub Actions CI |
| **Key outputs** | `AgentRuleFile`, `FleetProvisionResult`, `PlatformMetadata` |
| **Contains** | `models.py`, `service.py` (`MultiAgentService`) |
| **Depends on** | `devsentinel.core` |
| **Used by** | API layer (`GET /multi-agent/platforms`, `POST /multi-agent/generate`, `POST /multi-agent/provision`), CLI |

### `devsentinel.cli`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/cli/` & `scripts/devsentinel_cli.py` |
| **Status** | Implemented: 2026-10-21 |
| **Responsibility** | Unified command-line interface for local developers and headless CI/CD pipeline gating |
| **Subcommands** | `audit`, `scan`, `init`, `docs check`, `serve` |
| **Depends on** | `devsentinel.core`, `devsentinel.modules.*` |

### `devsentinel.modules.reporter`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/modules/reporter/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Aggregate and format violations for API responses, HTML/Markdown exports, and UI consumption |
| **Key outputs** | `ComplianceReport` — grouped and sorted violation summary |
| **Depends on** | `devsentinel.core`, `devsentinel.modules.standards`, `devsentinel.modules.analyzer` |
| **Used by** | API layer, frontend |

### `devsentinel.integrations.antigravity`

| Property | Value |
|---|---|
| **Location** | `backend/devsentinel/integrations/antigravity/` |
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | All Antigravity-specific integration code. Hook scripts are standalone executables here. Platform-specific logic must stay in this package, not bleed into domain modules. |
| **Key files** | `hooks/security_gate.py` (Pre/PostToolUse), `hooks/registry_advisor.py` (PreInvocation), `hooks/standards_reminder.py` (PreInvocation) |
| **Depends on** | `devsentinel.core`, relevant domain modules |
| **Used by** | Antigravity via `.agents/hooks.json` |
| **Do not add** | Business logic that is not Antigravity-specific; put that in a domain module |

---

## Frontend Modules

### `frontend/src/components/shared`

| Property | Value |
|---|---|
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Reusable UI primitives with no business logic |
| **Registered components** | Button, Card, Badge, MetricCard, HealthScoreDial, Modal |

### `frontend/src/pages`

| Property | Value |
|---|---|
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | Feature views combining shared UI with domain behavior |
| **Known pages** | LandingPage, AuthPage, DashboardPage, ViolationsPage, SimulatorLabPage, RegistryPage, MultiAgentPage, ReporterPage |

### `frontend/src/lib/api`

| Property | Value |
|---|---|
| **Status** | Implemented: 2026-10-19 |
| **Responsibility** | HTTP communication with the backend API |
| **Key files** | `client.ts` (shared API client) |

---

## Editor Extensions

### `vscode-extension`

| Property | Value |
|---|---|
| **Status** | Implemented: 2026-10-22 |
| **Location** | `vscode-extension/` |
| **Responsibility** | Native VS Code extension packaging DevSentinel sidebar dock, status bar item, save listeners, and commands |
| **Key files** | `src/extension.ts`, `src/DevSentinelViewProvider.ts`, `package.json` |

---

## How to Add a New Module

1. Define the module's responsibility in a single sentence.
2. Identify its dependencies (other modules it will use).
3. Add it to this registry with status "Planned".
4. Create the directory and an empty `__init__.py` (or `index.ts`).
5. Add a `README.md` to the module directory when the first implementation is added.
6. Update status to "Implemented: YYYY-MM-DD" when complete.
