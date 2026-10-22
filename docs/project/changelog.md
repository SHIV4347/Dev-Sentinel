# Changelog - DevSentinel

All meaningful changes to this project are recorded here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [0.6.0] - 2026-10-21

### Milestone 6: Multi-Agent Platform Hub, Standalone CLI & SaaS UX Overhaul

#### Added
- **Multi-Agent Governance Engine** (`devsentinel.modules.multi_agent`):
  - `MultiAgentService`: Generates unified, platform-native rule definitions and CI/CD gates across Google Antigravity (`AGENTS.md`), Claude Code (`CLAUDE.md`), Cursor IDE (`.cursorrules` and `.cursor/rules/security.mdc`), GitHub Copilot (`.github/copilot-instructions.md`), and GitHub Actions (`.github/workflows/devsentinel-gate.yml`).
  - `devsentinel.api.multi_agent`: Added endpoints `GET /multi-agent/platforms`, `POST /multi-agent/generate`, and `POST /multi-agent/provision`.
- **Standalone DevSentinel CLI** (`devsentinel.cli` & `scripts/devsentinel_cli.py`):
  - Headless CLI for developers and automated CI/CD pipelines.
  - Subcommands: `audit` (with `--fail-on-critical`), `scan` (security rules), `init` (fleet provisioning), `docs check` (freshness audit), and `serve` (FastAPI daemon).
- **Public SaaS Landing Page** (`frontend/src/pages/LandingPage.tsx`):
  - High-impact SaaS marketing showcase with hero value proposition, animated end-to-end architecture flow, 4 enterprise governance pillars, competitive matrix, and an interactive live hook gate teaser.
- **Enterprise Authentication & User Identity** (`frontend/src/context/AuthContext.tsx` & `frontend/src/components/shared/AuthModal.tsx`):
  - User identity state persisted in `localStorage`.
  - 1-Click Demo Personas (*Lead Architect*, *Chief Security Officer*, *AI Engineer*), plus email Sign In and Registration forms.
  - Workspace repository switcher in the header.
- **IDE Extension Sidebar Dock** (`frontend/src/features/ExtensionSidebarView.tsx`):
  - Ultra-compact view tailored for IDE sidebar panels (300px-450px).
  - Compact Health Index score ring, live hook intercept status, and 1-click **"Copy for Agent Prompt"** button that surfaces reusable AST utilities directly into developer prompts.
- **Dedicated Simulator Lab Tab** (`frontend/src/pages/SimulatorLabPage.tsx`):
  - Separated the heavy code editor sandbox and telemetry audit stream into its own tab, simplifying and decluttering the executive Dashboard.
- **Multi-Agent Fleet Page** (`frontend/src/pages/MultiAgentPage.tsx`):
  - UI to preview, customize, and provision governance rules across all supported AI agents with 1 click.

---

## [0.5.1] - 2026-10-20

### Enterprise Light Theme & Antigravity Interactive Intelligence

#### Added
- **Interactive Antigravity Simulator Sandbox** (`frontend/src/features/AntigravitySimulator.tsx`):
  - In-browser live playground for testing agent write tool payloads (`write_to_file`, `replace_file_content`).
  - One-click presets for testing hardcoded credential exposures (OpenAI keys, GitHub PATs, AWS IAM keys) and compliant patterns.
  - Live intercept output display reflecting real Antigravity `PreToolUse` decisions with copyable remediation alerts.
- **Live Governance Telemetry Stream** (`frontend/src/features/AuditFeed.tsx`):
  - Chronological live feed reading real-time agent interceptions from `.agents/security_gate_audit.log`.
  - Displays decision verdicts (`ALLOWED` / `BLOCKED`), event types, target files, and expandable violation inspector.
- **Reporter API Hook Telemetry & Simulation Endpoints** (`devsentinel.api.reporter`):
  - `GET /reporter/audit-log`: Fetches recent Antigravity lifecycle interception events.
  - `POST /reporter/simulate-gate`: Simulates hook gate decision on arbitrary code buffers.
- **Enterprise Light Theme Overhaul**:
  - Transformed frontend from dark mode into a high-contrast enterprise light design (Stripe/Linear aesthetics).
  - Clean light slate background (`#f8fafc`), floating white glass panels with multi-layer drop shadows, pastel status pills, and high-contrast typography.
  - Upgraded `HealthScoreDial`, `MetricCard`, `Badge`, `Button`, `Modal`, `DashboardPage`, `ViolationsPage`, `RegistryPage`, `AnalyzerPage`, and `ReporterPage`.

#### Changed
- **Scanner Performance Optimization** (`devsentinel.modules.analyzer.service`):
  - Replaced per-file sequential Bandit subprocess calls with batch recursive directory execution (`--exclude tests,.venv,node_modules`).
  - Scan time reduced from 40+ seconds down to ~0.7 seconds, eliminating API read timeouts.
- **Test Fixture Exclusions**:
  - Excluded test fixtures (`tests/`) from production compliance deductions in `SecurityAnalyzer` and `StandardsService`.

---

## [0.5.0] - 2026-10-19

### Milestone 5: Documentation Manager & Multi-Project Governance

#### Added
- **Living Documentation Freshness Engine** (`devsentinel.modules.docs_manager.service`):
  - `DocumentationManager`: Maps source code directories to architectural documentation files.
  - Automatically compares source code modification timestamps against associated markdown documentation.
  - Classifies documentation status: `FRESH`, `STALE`, `MISSING`, or `ORPHANED`.
  - Audits changelog currency: detects when meaningful code changes exist without corresponding entries in `docs/project/changelog.md`.
- **Multi-Project Regulatory Engine** (`devsentinel.modules.docs_manager.regulator`):
  - `MultiProjectRegulator`: Bootstraps governance frameworks into external repositories.
  - Generates parameterized `AGENTS.md` rules, `.agents/standards.yaml`, `.agents/hooks.json`, and baseline `docs/` hierarchy (`system-overview.md`, `changelog.md`).
  - `audit_external_project`: Audits arbitrary external codebases against living documentation standards.
- **Documentation API Endpoints** (`devsentinel.api.docs_manager`):
  - `GET /docs/audit`: Evaluates documentation freshness and changelog currency across a target workspace.
  - `POST /docs/init`: Bootstraps DevSentinel governance rules and files in any repository.
- **Antigravity Living Documentation Hook** (`devsentinel.integrations.antigravity.hooks.standards_reminder`):
  - `PreInvocation` hook configured in `.agents/hooks.json`.
  - Scans workspace for stale/missing documentation and injects ephemeral context warnings directly into agent prompts.
- **Testing & Quality Assurance**:
  - Test suite expanded to 60 passing tests (`pytest`).
  - Backend test coverage raised to 86.79% (exceeding 80% threshold).
  - 0 Ruff lint/format errors and 0 Bandit security vulnerabilities.

---

## [0.4.0] - 2026-10-19

### Milestone 4: Compliance Reporter & Web Dashboard

#### Added
- **Compliance Reporter Engine** (`devsentinel.modules.reporter`):
  - `HealthScore` algorithm computing a 0-100 weighted index and letter grades (`A+`, `A`, `B`, `C`, `D`, `F`).
  - `ReporterService` orchestrating security and standards analyzers into consolidated audit reports.
  - Multi-format report export: GitHub Flavored Markdown (`.md`), standalone dark-mode styled HTML (`.html`), and JSON (`.json`).
- **Reporter API Endpoints** (`devsentinel.api.reporter`):
  - `GET /reporter/compliance`: Real-time health scores, rating, and itemized findings.
  - `GET /reporter/export`: Downloadable audit documents with MIME content headers.
- **React 18 + Vite Web Dashboard** (`frontend/`):
  - Modern glassmorphic dark theme with Tailwind CSS, custom HSL color tokens, and Google Fonts (Inter, JetBrains Mono).
  - Shared UI primitive library: `Button`, `Card`, `Badge`, `MetricCard`, `HealthScoreDial`, `Modal`.
  - `DashboardPage`: Real-time SVG circular health score gauge, KPI metrics, severity distribution, and immediate attention table.
  - `ViolationsPage`: Interactive findings table with severity and category filters, search input, and code snippet inspector modal.
  - `RegistryPage`: Live searchable AST component browser with signature boxes and one-click workspace re-indexing.
  - `AnalyzerPage`: Workspace topology viewer with multi-color language progress bar, framework detection, and manifest list.
  - `ReporterPage`: Formatted compliance audit viewer with one-click Markdown, HTML, and JSON download actions.
  - Live FastAPI backend connectivity status indicator in application header.
- **Testing & Verification**:
  - Test suite expanded to 53 passing tests (`pytest`).
  - Backend test coverage raised to 86.86%.
  - Frontend production bundle compiles cleanly with 0 TypeScript errors (`npm run build`).
  - 0 Ruff errors and 0 Bandit security issues.

---

## [0.3.0] - 2026-10-19

### Milestone 3: Reusable Code Registry & Discovery Engine

#### Added
- **AST Component Indexer** (`devsentinel.modules.registry.indexer`):
  - Abstract syntax tree parser extracting public functions, classes, Pydantic models, and API endpoints.
  - Generates parameter & return type signatures (`inspect`-style).
  - Extracts docstrings and line numbers without executing source code.
  - Automatically derives semantic search tags by tokenizing names, module hierarchies, and docstrings.
- **Registry Catalog & Search Service** (`devsentinel.modules.registry.service`):
  - In-memory component catalog with filtering by `ComponentType` (`function`, `class`, `hook`, `endpoint`, `model`).
  - Relevance-scored keyword and token search ranking algorithm.
  - Duplicate detection engine identifying existing components with matching purpose.
- **FastAPI Registry Endpoints** (`devsentinel.api.registry`):
  - `GET /registry/components`: Returns paginated list of cataloged components with optional type filtering.
  - `GET /registry/search?q={query}`: High-precision semantic search across indexed functions and classes.
  - `POST /registry/index`: Initiates workspace AST scanning with path-traversal safety protection.
- **Antigravity Advisory Hook** (`devsentinel.integrations.antigravity.hooks.registry_advisor`):
  - Lifecycle hook executing on `PreInvocation` events.
  - Analyzes upcoming agent prompts and injects ephemeral advisory recommendations of existing reusable components.
  - Configured in `.agents/hooks.json` and `.agents/hooks/registry_advisor.py`.
- **Testing & Verification**:
  - Test suite expanded to 46 passing unit and integration tests.
  - Test coverage maintains 86.32% across the entire backend.
  - 0 Ruff lint/format errors and 0 Bandit security vulnerabilities.

---

## [0.2.0] - 2026-10-19

### Milestone 2: Project Analyzer and Standards Engine

#### Added
- **Workspace Structure Analyzer** (`devsentinel.modules.analyzer.workspace`):
  - File classification across 20+ programming languages.
  - Manifest-based framework detection (FastAPI, Django, Flask, React, Next.js, Vite, Vue, Express, Tailwind CSS).
  - Dependency manifest locator (`pyproject.toml`, `requirements.txt`, `package.json`, `Cargo.toml`, etc.).
  - Directory structure hierarchy extraction.
- **Standards Evaluation Engine** (`devsentinel.modules.standards`):
  - `PolicyConfig` schema for declared engineering rules.
  - YAML policy loader (`load_policy_from_yaml`) and default standards policy (`get_default_policy`).
  - AST Evaluator: `NamingEvaluator` for `snake_case` functions and `PascalCase` classes.
  - AST Evaluator: `TypeAnnotationEvaluator` enforcing public parameter and return type signatures.
  - AST Evaluator: `FunctionLengthEvaluator` enforcing modular function line limits.
  - `StandardsService` orchestrating policy execution on code buffers, files, and workspaces.
  - `.agents/standards.yaml`: Repository policy configuration file.
- **FastAPI Application & Endpoints** (`devsentinel.api`):
  - `GET /health`: Health status and version verification.
  - `POST /analyze/workspace`: Deep workspace layout and language analysis.
  - `POST /analyze/security`: Scan buffers or directories for secrets and Bandit findings.
  - `POST /analyze/standards`: Evaluate code against configured standards policies.
  - `GET /violations/summary`: Aggregated violation metrics grouped by severity.
  - Centralized error handlers returning standardized JSON envelopes for `DevSentinelError` and validation errors.
- **Future Milestone Specifications** (`docs/milestones/`):
  - Detailed architectural roadmaps for Milestones 3, 4, 5, and 6.
- **Testing & Quality Assurance**:
  - Test suite expanded to 37 passing unit and integration tests.
  - Code coverage increased to 87.50%.
  - Zero Ruff linter/formatter errors and zero Bandit security issues.

---

## [0.1.0] - 2026-10-19

### Milestone 1: Security Gate Hook PoC

#### Added
- Core utilities: `config`, `logging`, `exceptions`, `responses`, `validators`, `pagination`.
- Secret pattern analyzer and Bandit integration (`SecurityAnalyzer`).
- Antigravity lifecycle hook runner (`security_gate.py`).
- Active `.agents/hooks.json` configuration and audit logger.
- GitHub Actions CI workflow in `.github/workflows/ci.yml`.

---

## [0.0.1] - 2026-10-19

### Milestone 0: Foundation Phase

#### Added
- Full documentation structure in `docs/`.
- `AGENTS.md` mandatory AI coding agent rules.
- Architecture Decision Records: ADR-001 through ADR-005.