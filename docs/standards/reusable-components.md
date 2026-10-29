# Reusable Components Registry â€” DevSentinel

This document is the authoritative registry of shared components, utilities, and services in the DevSentinel codebase.

**Before creating any new function, class, component, hook, or utility, check this registry.**

If an entry exists that meets your need â€” use it.
If an entry exists that partially meets your need â€” extend it (backward-compatibly) rather than creating a parallel implementation.
If nothing exists â€” create it, add it to the correct shared location, and register it here.

---

## Registry Status

**Current status**: Foundation phase. No implementations exist yet. Entries below are planned for the first implementation phase.

---

## Backend â€” Core Utilities

> **Status**: Core utilities implemented in Milestone 1.

### `core/responses.py`

| Property | Value |
|---|---|
| **Purpose** | Build standardized API response objects |
| **Module** | `devsentinel.core.responses` |
| **Key functions** | `success_response(data, meta)`, `error_response(code, message, details)` |
| **When to use** | In every FastAPI route handler for all responses |
| **Do not use** | For returning data inside service functions (return domain models there) |

### `core/exceptions.py`

| Property | Value |
|---|---|
| **Purpose** | Project-wide custom exception hierarchy |
| **Module** | `devsentinel.core.exceptions` |
| **Key classes** | `DevSentinelError`, `ValidationError`, `AnalysisError`, `PolicyViolationError`, `NotFoundError`, `ConfigurationError` |
| **When to use** | Whenever a module needs to raise a domain error |
| **Do not use** | Do not raise raw `ValueError` or `RuntimeError` in service code |

### `core/logging.py`

| Property | Value |
|---|---|
| **Purpose** | Configure and provide structured JSON loggers |
| **Module** | `devsentinel.core.logging` |
| **Key functions** | `get_logger(name: str) -> logging.Logger` |
| **When to use** | At the top of every Python module that needs logging |
| **Do not use** | Never use `print()` for application output |

### `core/config.py`

| Property | Value |
|---|---|
| **Purpose** | Load application configuration from environment variables |
| **Module** | `devsentinel.core.config` |
| **Key exports** | `Settings` (Pydantic BaseSettings), `get_settings()` (cached singleton) |
| **When to use** | Any module that needs configuration values |
| **Do not use** | Do not read `os.environ` directly in module code |

### `core/validators.py`

| Property | Value |
|---|---|
| **Purpose** | Shared input validation helpers |
| **Module** | `devsentinel.core.validators` |
| **Key functions** | `resolve_safe_path(workspace, user_path)` â€” path traversal protection |
| **When to use** | Any function that receives a file path from an external source |
| **Do not use** | Do not resolve external paths without this function |

### `core/pagination.py`

| Property | Value |
|---|---|
| **Purpose** | Shared pagination logic for list API endpoints |
| **Module** | `devsentinel.core.pagination` |
| **Key exports** | `PaginationParams` (Pydantic model), `paginate(items, params)` |
| **When to use** | In every list endpoint that returns multiple items |

---

## Frontend — Shared Components

> **Status**: Implemented in Milestone 4 (2026-10-19).

### `Button`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/Button/` |
| **Purpose** | Primary interactive button element |
| **Props** | `variant: 'primary' | 'secondary' | 'danger'`, `size: 'sm' | 'md' | 'lg'`, `disabled`, `loading`, `onClick`, `children` |
| **Usage** | All clickable button elements in the UI |
| **Do not** | Create inline `<button>` elements with custom styling |

### `Input`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/Input/` |
| **Purpose** | Styled text input with label and error state |
| **Props** | `label`, `error`, `placeholder`, `value`, `onChange`, `disabled`, `type` |
| **Usage** | All form text inputs |

### `Card`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/Card/` |
| **Purpose** | Container with consistent border, padding, and shadow |
| **Props** | `children`, `title?`, `className?` |
| **Usage** | Content sections, metric displays, violation items |

### `Modal`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/Modal/` |
| **Purpose** | Accessible overlay dialog |
| **Props** | `isOpen`, `onClose`, `title`, `children`, `size?` |
| **Usage** | Confirmation dialogs, detail views |

### `DataTable`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/DataTable/` |
| **Purpose** | Tabular data display with sort support |
| **Props** | `columns: Column[]`, `data: T[]`, `loading?`, `emptyState?` |
| **Usage** | Violations list, registry list |

### `Pagination`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/Pagination/` |
| **Purpose** | Page navigation controls |
| **Props** | `currentPage`, `totalPages`, `onPageChange` |
| **Usage** | Any paginated list view |

### `LoadingState`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/LoadingState/` |
| **Purpose** | Spinner or skeleton placeholder during data fetch |
| **Props** | `message?`, `size?` |
| **Usage** | While waiting for API responses |

### `EmptyState`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/EmptyState/` |
| **Purpose** | Friendly empty-list message with optional action |
| **Props** | `title`, `description?`, `action?` |
| **Usage** | When a list has no items |

### `ErrorState`

| Property | Value |
|---|---|
| **Path** | `frontend/src/components/shared/ErrorState/` |
| **Purpose** | Error display with retry capability |
| **Props** | `message`, `onRetry?` |
| **Usage** | When an API request fails |

---

## Frontend â€” Shared Hooks

> **Status**: Core utilities implemented in Milestone 1.

### `usePagination`

| Property | Value |
|---|---|
| **Path** | `frontend/src/hooks/usePagination.ts` |
| **Purpose** | Manage current page state and page change handler |
| **Usage** | Any paginated list view alongside `Pagination` component |

---

## Frontend â€” API Client

### `lib/api/client.ts`

| Property | Value |
|---|---|
| **Purpose** | Shared Axios instance with base URL and error interceptors |
| **When to use** | All HTTP communication; do not create separate Axios instances |

---

## How to Add a New Entry

When you create a new shared utility, component, or service:

1. Add it to the appropriate section above.
2. Fill in all properties: path, purpose, public interface, usage guidance.
3. Mark its status as "Implemented" with the date.
4. Link to the source file.

When you implement a planned entry:

1. Update its status from "Planned" to "Implemented: YYYY-MM-DD".
2. Verify the props/interface matches what was implemented.
3. Update the link to point to the actual source file.


---

## Backend - Analysis & Standards Services (Milestone 2 Implemented)

### `modules/analyzer/workspace.py`
| Property | Value |
|---|---|
| **Purpose** | Map directory structure, detect programming languages, frameworks, and dependency manifests |
| **Module** | `devsentinel.modules.analyzer.workspace` |
| **Key class** | `WorkspaceAnalyzer().analyze(workspace_path: Path | str) -> WorkspaceAnalysisResult` |
| **When to use** | Whenever workspace topology, languages, or frameworks must be identified |

### `modules/standards/service.py`
| Property | Value |
|---|---|
| **Purpose** | Orchestrate AST evaluation of code and workspaces against YAML standards policies |
| **Module** | `devsentinel.modules.standards.service` |
| **Key class** | `StandardsService().evaluate_code(...)`, `evaluate_workspace(...)` |
| **When to use** | Linting, agent compliance gating, or PR verification against engineering standards |

### `modules/standards/policy_loader.py`
| Property | Value |
|---|---|
| **Purpose** | Parse and validate YAML policy files into typed `PolicyConfig` models |
| **Module** | `devsentinel.modules.standards.policy_loader` |
| **Key functions** | `load_policy_from_yaml(path_or_str)`, `get_default_policy()` |
| **When to use** | Loading project-specific or default standards policies |

---

## Backend - Reusable Code Registry & Discovery (Milestone 3 Implemented)

### `modules/registry/indexer.py`
| Property | Value |
|---|---|
| **Purpose** | Parse Python source files via AST to extract public functions, classes, models, signatures, docstrings, and search tags |
| **Module** | `devsentinel.modules.registry.indexer` |
| **Key class** | `ASTIndexer().index_file(file_path, base_dir)`, `index_code(code, file_path, module_path)` |
| **When to use** | Extracting component metadata from Python source files without executing them |

### `modules/registry/service.py`
| Property | Value |
|---|---|
| **Purpose** | In-memory component catalog, semantic relevance search, and duplicate candidate detection |
| **Module** | `devsentinel.modules.registry.service` |
| **Key class / functions** | `RegistryService().search(query, limit)`, `index_workspace(workspace_root)`, `detect_duplicates(name, signature)`, `get_registry_service()` |
| **When to use** | Cataloging repository utilities, finding reusable functions, or preventing duplicate code |

### `integrations/antigravity/hooks/registry_advisor.py`
| Property | Value |
|---|---|
| **Purpose** | Antigravity PreInvocation hook advising agents on existing utilities matching prompt intent |
| **Module** | `devsentinel.integrations.antigravity.hooks.registry_advisor` |
| **Key functions** | `process_advisor_query(query, workspace_root)`, `process_hook_payload(payload)` |
| **When to use** | Intercepting agent invocation loops to inject ephemeral reuse recommendations |

---

## Backend - Compliance Reporter & Audit (Milestone 4 Implemented)

### `modules/reporter/service.py`
| Property | Value |
|---|---|
| **Purpose** | Multi-analyzer audit compilation, HealthScore calculation, and export into Markdown and HTML |
| **Module** | `devsentinel.modules.reporter.service` |
| **Key class / methods** | `ReporterService().generate_report(workspace_path)`, `export(report, fmt)`, `export_markdown(report)`, `export_html(report)` |
| **When to use** | Compiling project-wide health metrics, CI audit logs, and downloadable reports |

---

## Backend - Documentation Manager & Governance (Milestone 5 Implemented)

### `modules/docs_manager/service.py`
| Property | Value |
|---|---|
| **Purpose** | Track living documentation freshness, detect code-doc modification timestamp lag, and verify changelog currency |
| **Module** | `devsentinel.modules.docs_manager.service` |
| **Key class / methods** | `DocumentationManager().audit_workspace(workspace_root: Path | str) -> WorkspaceDocAuditResult` |
| **When to use** | Continuous doc verification, CI pre-checks, and agent prompt context injection |

### `modules/docs_manager/regulator.py`
| Property | Value |
|---|---|
| **Purpose** | Bootstrap DevSentinel governance (`AGENTS.md`, `.agents/`, baseline `docs/`) in external projects and audit their compliance |
| **Module** | `devsentinel.modules.docs_manager.regulator` |
| **Key class / methods** | `MultiProjectRegulator().init_project_governance(target_path, project_name)`, `audit_external_project(target_path)` |
| **When to use** | Onboarding external client/enterprise repos to DevSentinel engineering governance |

### `integrations/antigravity/hooks/standards_reminder.py`
| Property | Value |
|---|---|
| **Purpose** | Antigravity `PreInvocation` hook injecting ephemeral warning messages into agent prompts when documentation lags behind code changes |
| **Module** | `devsentinel.integrations.antigravity.hooks.standards_reminder` |
| **Key functions** | `process_pre_invocation(payload, workspace_root)`, CLI execution entrypoint |
| **When to use** | Auto-informing coding agents during invocation when project documentation requires updates |

---

## Frontend â€” Sentinel Design System Primitives (Creme & Coffee Theme)

### `frontend/src/components/sentinel/ui.tsx`
| Property | Value |
|---|---|
| **Purpose** | Brand UI primitives for the Creme & Coffee theme (Space Grotesk + JetBrains Mono) |
| **Components** | `Logo`, `LiveDot`, `Chip`, `PageHeader`, `Panel`, `Button` |
| **When to use** | Building or updating any page within the DevSentinel dashboard, landing page, or shells |

### `frontend/src/lib/sentinelData.ts`
| Property | Value |
|---|---|
| **Purpose** | Centralized type definitions (`Tone`, `ModuleKey`), telemetry feeds, and module metadata |
| **Key exports** | `feed`, `issues`, `modules`, `toneChip`, `toneDot`, `toneText` |
| **When to use** | Providing fallback telemetry and uniform module metadata across pages |
