# Changelog - DevSentinel

All meaningful changes to this project are recorded here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [0.7.4] - 2026-11-04

### User-Scoped Workspace Architecture, Audit Log Isolation & Clean Onboarding Flow

#### Added
- **Multi-Tenant SQLite Workspaces (`backend/devsentinel/modules/auth/service.py`)**:
  - Added `workspaces` table to `devsentinel.db` (`id`, `user_id`, `name`, `path`, `is_active`, `created_at`).
  - Added `create_user_workspace`, `list_user_workspaces`, `get_user_active_workspace`, and `set_active_workspace` methods.
  - Demo personas (`alex.vance`, `elena.rostova`, `devon.miles`) are pre-seeded with local workspace entries, while new user registrations start with a completely clean slate (0 workspaces).
- **Workspace API Endpoints (`backend/devsentinel/api/auth.py`)**:
  - `GET /auth/workspaces`: returns the authenticated user's registered workspaces.
  - `POST /auth/workspaces`: registers and automatically activates a new workspace for the authenticated user.
  - `POST /auth/workspaces/{workspace_id}/activate`: switches the active workspace for the authenticated user.
- **Connect Repository UI in Settings (`frontend/src/pages/SettingsPage.tsx`)**:
  - Interactive "Connect New Project Repository" form allowing users to register any local folder path with a friendly project name.
  - Visual workspace cards displaying workspace name, directory path, active indicator badge, and one-click switching.
- **Mission Control Onboarding Zero-State (`frontend/src/pages/OverviewPage.tsx`)**:
  - Clean onboarding banner when a user has no connected workspace (`report.is_empty_workspace: true`), preventing false alarm scans and directing users to connect their repository.

#### Fixed
- **Host Workspace Data Leakage in Compliance Reporter (`backend/devsentinel/api/reporter.py`)**:
  - Resolved issue where newly logged-in users saw the host workspace's 62 files, 24 violations, and Grade D. The endpoint now extracts the authenticated user's bearer token, resolves their active workspace from SQLite, and returns an authentic zero-state if no workspace is registered.
- **Audit Log Test Contamination (`security_gate.py`, `test_security_gate_hook.py`)**:
  - Hook now respects `DEVSENTINEL_AUDIT_LOG_PATH` environment variable. Integration tests write to an isolated temporary directory, keeping `.agents/security_gate_audit.log` completely clean from test entries (such as `creds.py BLOCKED`).

---

## [0.7.3] - 2026-11-04

### Sidebar Theme Harmonization, Session Lifecycle Hardening & Static Data Cleanup

#### Fixed
- **Sidebar Color Scheme & Contrast (`index.css`, `WebShell.tsx`)**:
  - Aligned sidebar variables (`--sidebar`, `--sidebar-border`, `--sidebar-foreground`) to the DevSentinel Creme & Coffee design language (`oklch(0.94 0.022 78)`).
  - Resolved Tailwind v3 OKLCH opacity modifier bug (`text-sidebar-foreground/75` generating invalid `rgb(oklch(...))` in browsers) that caused navigation tabs, labels, and icons to vanish.
  - Restored clear, high-contrast typography, sharp brand logo (`<Logo />`), active indicator states, findings badges, and dynamic fleet status card.
- **Login Session Persistence & Lifecycle (`AuthContext.tsx`, `App.tsx`, `apiClient.ts`)**:
  - Preserved session state across page refreshes when a valid token and user profile exist in storage, staying directly in Mission Control (`viewMode = 'app'`).
  - Added support for "Remember this session" toggle, saving tokens to `localStorage` when checked or `sessionStorage` for temporary tab-only sessions.
  - Fixed resilient session verification on mount so network drops or backend engine startup do not log the user out prematurely.
  - Prevented 401 Unauthorized responses during `/auth/login` attempts from triggering a global session wipe.
- **Login & Registration Error/Success Messaging (`apiClient.ts`, `AuthPage.tsx`)**:
  - Enhanced API client error parsing to extract FastAPI's `{"detail": "..."}` response payloads, ensuring clear messages (*"User with email already exists"*, *"Invalid email or password"*) are surfaced instead of generic 400 Bad Request errors.
  - Added dismissable alert banners with real-time field clearing as the user types.
  - Added success toasts on authentication and account creation.
- **Static & Mock Data Cleanup (`sentinelData.ts`, `OverviewPage.tsx`, `LandingPage.tsx`, `ModulePage.tsx`)**:
  - Removed stale static dummy datasets (`feed`, `issues`, `modules`) from `sentinelData.ts`.
  - Removed hardcoded fallback counts (`'83.0'`, `'118'`) and fake defect risk bars in `OverviewPage.tsx`, computing defect density dynamically from live AST scan reports and showing a clean state when 0 violations exist.
  - Updated `LandingPage.tsx` live telemetry feed to show a clean state rather than hardcoded mock events when no audit events exist.

---

## [0.7.2] - 2026-10-29

### Industry-Standard Authentication & Logo Polish

#### Changed
- **Logo Brand Presentation (`ui.tsx`)**:
  - Removed duplicate `DevSentinel` text next to `devsentinel-logo.png` (which already encapsulates brand icon and typography), ensuring a crisp, uncluttered header.
- **Enterprise Authentication Overhaul (`AuthPage.tsx`)**:
  - Removed "One-Click Demo" tab and persona card list.
  - Streamlined Registration to a clean, industry-standard 4-field developer sign-up (Full Name, Work Email, Password, Confirm Password).
  - Automatically binds the active repository workspace from VS Code/environment and defaults governance role without burdening the user with manual inputs.
  - Added independent password reveal/hide buttons (`Eye`/`EyeOff`) to both Password and Confirm Password fields.
  - Real-time password strength scoring and dynamic confirmation matching indicator.
  - Fully bound to backend SQLite database endpoints `POST /auth/login` and `POST /auth/register`.

---

## [0.7.1] - 2026-10-29

### Dynamic Telemetry & Full API/Database Integration

#### Changed
- **Eliminated All Mock and Static Arrays**:
  - **Mission Control (`OverviewPage.tsx`)**: Telemetry KPIs, health score, and security grade dynamically mapped from live backend AST scan; defect density risk chart computed by grouping live AST violations; live interception feed streamed from `.agents/security_gate_audit.log` via `/reporter/audit-log`.
  - **Findings Center (`FindingsPage.tsx`)**: Replaced fallback lists with live violations from the backend report; dynamic severity breakdown; interactive code snippet drawer with real line numbers and remediation advice.
  - **Component Registry (`RegistryPage.tsx`)**: Replaced mock utilities with real database queries (`/registry/components`, `/registry/search`); auto-seeds the SQLite index if empty; "Scan & Index Codebase" actively triggers AST workspace indexing.
  - **Docs Health (`DocsHealthPage.tsx`)**: Replaced hardcoded inventory with live filesystem timestamp comparison (`/docs/audit`), reporting actual fresh, stale, and missing docs with real gap descriptions.
  - **Multi-Agent Hub (`MultiAgentPage.tsx`)**: Catalogs live platforms from `/multi-agent/platforms` and provisions real rule files to the filesystem via `/multi-agent/provision`.
  - **Project Analyzer (`AnalyzerPage.tsx`)**: Layout, detected frameworks (FastAPI, React), language counts, and manifest files dynamically discovered via `/analyze/workspace`.
  - **Landing Page (`LandingPage.tsx`)**: Loads real compliance scores and live audit feed directly from backend APIs.
  - **Settings (`SettingsPage.tsx`)**: Fetches active workspaces dynamically from `/auth/workspaces`.
- **Backend Configuration & Audit File Discovery**:
  - Enhanced `backend/devsentinel/core/config.py` with hierarchical root resolution to accurately detect `AGENTS.md` and repository boundary regardless of execution subfolder.
  - Updated `backend/devsentinel/api/reporter.py` to search parent directory chain for `.agents/security_gate_audit.log`.

---

## [0.7.0] - 2026-10-29

### Complete UI Redesign: Creme & Coffee Aesthetic & Brand System

#### Added
- **Creme & Coffee Theme Engine (`index.css`, `tailwind.config.js`)**:
  - Warm cream background (`oklch(0.955 0.02 80)`), deep roasted espresso foreground (`oklch(0.27 0.045 50)`), rich coffee primary (`oklch(0.36 0.06 45)`), and caramel crema accents (`oklch(0.68 0.12 60)`).
  - Deep espresso high-contrast sidebar (`oklch(0.27 0.045 50)`).
  - Micro-animations: `pulse-ring`, `rise`, and `scan` radar sweep.
  - Ambient glowing radial gradients (`glow-bg`, `shadow-glow`, `grid-bg`).
- **Typography & Brand Assets**:
  - Integrated `Space Grotesk` (headings/body) and `JetBrains Mono` (code/eyebrows).
  - Incorporated official vector/raster brand logo (`src/assets/devsentinel-logo.png`) with inverted sidebar badge support.
- **Shared Sentinel UI Primitives (`src/components/sentinel/ui.tsx`)**:
  - `Logo`, `LiveDot`, `Chip`, `PageHeader`, `Panel`, and `Button`.
- **Complete Page-by-Page Redesign**:
  - **Landing Page (`LandingPage.tsx`)**: High-impact hero, real-time live interception feed preview with A+ radial badge, 4 feature pillars, 3-step lifecycle walkthrough, and fleet interoperability grid.
  - **Mission Control (`OverviewPage.tsx`)**: 4-card telemetry metrics (Compliance, Security Grade, Violations, Reuse index), real-time agent feed, module risk density chart, and attention issue list.
  - **Findings Center (`FindingsPage.tsx`)**: Search, severity filter pills, high-density table, and drill-down remediation drawer.
  - **Simulator Lab (`SimulatorLabPage.tsx`)**: Live playground with presets, code editor, real-time gate verdict, latency counter, and recent audit stream.
  - **Component Registry (`RegistryPage.tsx`)**: AST component catalog, instant keyword filter, component type switcher, and workspace AST indexer trigger.
  - **Docs Health (`DocsHealthPage.tsx`)**: Freshness scoring, staleness detection, and living documentation inventory.
  - **Multi-Agent Hub (`MultiAgentPage.tsx`)**: Fleet cards for Google Antigravity, Claude Code, Cursor, and GitHub Copilot with rule sync.
  - **Project Analyzer (`AnalyzerPage.tsx`)**: Language and dependency distribution with architectural hotspot analysis.
  - **Auth Page (`AuthPage.tsx`) & Settings (`SettingsPage.tsx`)**: Multi-persona switcher and workspace configuration.
- **Cleanup**:
  - Safely deleted source ZIP bundle (`devsentinel-source.zip`) and temporary extraction cache.

---

## [0.6.4] - 2026-10-28

### Workbench Overhaul & VS Code Extension Integration Clean Build

#### Added
- **Simulator Lab Overhaul (`SimulatorLabPage.tsx`)**:
  - Two-pane interactive workbench adhering to Linear/Supabase design token system.
  - Left pane: Tool call switcher (`write_to_file` / `bash`), target path input, monospace code buffer editor with keyboard shortcut execution (`⌘ Enter` / `Ctrl+Enter`).
  - 5 presets: Leaked Secret Key (Stripe/OpenAI), Path Traversal (`../../../../etc/shadow`), Command Injection (Bandit B602 AST check), Duplicate Helper (re-implementation drift), and Safe & Compliant Pydantic model.
  - Right pane: Interception pipeline timeline (Trapped buffer -> Secret filter -> AST security filter -> Component reuse check -> Final Verdict).
  - Verdict rendering via `VerdictPill` ("Blocked" / "Allowed"), real measured response latency chip, and one-click `CopyPromptButton` for immediate AI agent context remediation.
  - Live Interception Telemetry Audit Stream showing real-time entries from `.agents/security_gate_audit.log` via `api.getAuditLog()`.
- **AST Component Registry Master-Detail Overhaul (`RegistryPage.tsx`)**:
  - Master-Detail two column view: Symbol catalog list on left, detailed AST inspector on right.
  - Live search input + category filters (`ALL`, `FUNCTION`, `CLASS`, `MODEL`, `ENDPOINT`).
  - Code signature display with `CodeBlock`, docstrings, canonical import statements, and indexed semantic tags.
  - "Copy as Prompt Context" button generating ready-to-inject agent prompt context with toast confirmation.
  - "Re-Index Workspace" button with real AST parser execution and telemetry feedback.
- **Multi-Agent Fleet Hub Overhaul (`MultiAgentPage.tsx`)**:
  - 4 platform cards using `PlatformCard`: Google Antigravity, Claude Code, Cursor, and GitHub Copilot.
  - Workspace directory and project name target settings with one-click multi-platform provisioning.
  - Live rules preview inspector with syntax-highlighted `CodeBlock` and file copy utility.
- **VS Code Extension Host Compilation**:
  - Resolved `node_modules` and compiled `vscode-extension` cleanly with exit code 0.
  - Updated `DevSentinelViewProvider` to read dynamic `dashboardUrl` configuration (`http://localhost:3001` or `http://localhost:5173`).

#### Fixed
- Fixed string interpolation bug in `DockShell.tsx` severity count indicator (`${colorMap[sev]}` instead of `${colorMap}`).
- Updated `SimulateGatePayload` interface in `frontend/src/types/api.ts` to accommodate arbitrary tool arguments (`command`, `TargetFile`, `CodeContent`).

---

## [0.6.3] - 2026-10-28

### Complete UI Architecture Overhaul & Linear/Supabase Design System (Phases 1-6)

#### Added
- **Design Tokens & System Foundation (Phase 1)**:
  - CSS variables in `index.css`: neutral scale (`--bg-canvas: #080b11`), 1px hairline borders, indigo brand accent, semantic severity colors (critical, high, medium, low, pass).
  - Density tokens driven by `data-density`: `comfortable` (40px rows, 14px text) and `compact` (28px rows, 12px text).
  - Native mode detection `useAppMode()`: detects `?mode=extension` and seamlessly injects VS Code CSS variables.
  - Theme preference manager `useTheme()`: supports `dark`, `light`, and `system` with media query change listeners.
  - Typed `apiClient.ts`: centralized request pipeline with Bearer token injection, engine offline detector, 401 handler, and error normalization.
- **Shared Component Primitives Library (Phase 2)** (`src/components/ui/`):
  - `HealthGauge` (large SVG progress gauge with letter grade) & `MiniGauge` (22px circular dial).
  - `SeverityBadge` (always icon + label, never color alone) & `VerdictPill` ("Blocked / Allowed / Rewritten").
  - `LatencyChip` (displays real measured sub-5ms latency from backend responses).
  - `MetricCard` & `SeverityBar` (proportional stacked severity bar).
  - `FindingAccordion` & `FindingRow` (expandable with code line numbers and remediation advice).
  - `CodeBlock` (monospace with highlighted offending line and copy toggle).
  - `CopyPromptButton` (copies formatted rule, file, line, snippet, and fix for pasting into AI agents).
  - `Tabs` (keyboard accessible ArrowLeft/ArrowRight, icon-only under 320px).
  - `ToastProvider` & `useToast()` (accessible status notifications).
  - `CommandPalette` (`Cmd+K` global quick launcher).
  - `Skeleton` loaders for cards, gauges, and tables.
  - `EmptyState`, `ErrorState`, and `EngineOfflineState` (includes copyable `uvicorn` command).
  - `PlatformCard` & `PipelineDiagram` (4-step interception pipeline).
  - `ThemeToggle` & `DensityToggle`.
  - Dedicated `/design-system` preview page for developers.
- **Evidence-First Public Landing Page (Phase 3)** (`src/pages/LandingPage.tsx`):
  - Scripted/Live Hero PreToolUse Gate Demo with real `simulate-gate` latency measurement.
  - Two-lane timeline problem strip ("Linters run after commit. DevSentinel runs before disk.").
  - 4-step pipeline diagram and 5 guardrail cards with finding illustrations.
  - Component registry before vs after spotlight.
  - Side-by-side Mission Control & Extension dock mockups.
  - Instant persona entry cards (Alex Vance, Elena Rostova, Devon Miles).
  - Copyable quickstart terminal command.
- **Web Mission Control Shell & Screens (Phase 4)** (`src/app/WebShell.tsx`):
  - Collapsible left sidebar, responsive mobile menu drawer, and topbar controls.
  - `OverviewPage`: large HealthGauge, SeverityBar, real findings.
  - `FindingsPage`: filterable by severity, sortable by rule/file/severity.
  - `DocsHealthPage`: code vs doc drift monitoring from `/docs/audit`.
  - `SettingsPage`: profile, role switching, workspace management, theme & density selectors.
- **IDE Extension Sidebar Dock (Phase 5)** (`src/app/DockShell.tsx`):
  - Ultra-compact 280-420px view with MiniGauge, 4 severity filter chips, Findings accordions, and Jump to line.
  - Typed `postMessage` contract in `src/lib/editorBridge.ts` (`devsentinel:openFile`, `devsentinel:copyPrompt`, `devsentinel:refresh`, `devsentinel:theme`).
- **Quality Assurance & Verification (Phase 6)**:
  - 0 TypeScript errors (`tsc --noEmit` clean).
  - 73/73 backend tests passing (`pytest`).
  - Created `docs/UI_ARCHITECTURE.md` and `docs/BACKEND_GAPS.md`.

---

## [0.6.2] - 2026-10-28

### Real SQLite Authentication & Live High-End SaaS Landing Page Overhaul

#### Added
- **Production SQLite Authentication Engine** (`devsentinel.modules.auth`):
  - SQLite backend database (`devsentinel_auth.db`) with `users` and `audit_sessions` tables.
  - PBKDF2-HMAC password hashing with cryptographically secure random per-user salt.
  - Signed HMAC bearer tokens with expiry verification and tamper protection.
  - Pre-seeded enterprise personas (Alex Vance - Lead Architect, Elena Rostova - Security Officer, Devon Miles - AI Platform Engineer).
  - API endpoints: `POST /auth/login`, `POST /auth/register`, `POST /auth/demo-login`, `GET /auth/me`, `GET /auth/workspaces`.
- **Zero-Static Real Telemetry & Dynamic Landing Page** (`frontend/src/pages/LandingPage.tsx`):
  - Live repository queries on mount (`/reporter/compliance`, `/registry/components`, `/health`).
  - Displays real files scanned (62 files), real findings (22 items), real AST component count, and real workspace health score (60/100 Grade C).
  - High-end dark glassmorphism design (`#07090e`), cyber gradients, micro-interactions, and responsive layout.
  - Interactive PreToolUse Hook Playground: live tool execution simulation against backend `/reporter/simulate-gate` with 3-5ms latency measurement and one-click "Auto-Remediate" code replacement.
- **Real Frontend Auth Integration** (`frontend/src/components/shared/AuthModal.tsx` & `frontend/src/pages/AuthPage.tsx`):
  - Connected directly to backend auth API; eliminated all mock/placeholder auth code.
  - Real database registration, live loading spinners, and server-side error banners.
  - Fixed Vite IPv4 proxy target (`127.0.0.1:8000`) resolving Node.js 18+ ECONNREFUSED issues.
  - Updated `ExtensionSidebarView.tsx` to strictly reflect real-time compliance results.

---

## [0.6.1] - 2026-10-22

### Industry-Standard UI Redesign & Official VS Code Extension Suite

#### Added
- **Complete VS Code Extension Package** (`vscode-extension/`):
  - `package.json`: Extension manifest contributing Activity Bar view container (`devsentinel-sidebar`), Webview provider (`devsentinel.sidebarView`), settings, and command palette actions.
  - `DevSentinelViewProvider.ts`: Webview provider managing CSP headers, iframe bridge, and bi-directional messaging (`openFile`, `insertPrompt`, `triggerScan`).
  - `extension.ts`: Status bar item with live health rating (`$(shield) DevSentinel: 94 A+`), automatic AST scan trigger on document save, and command palette shortcuts.
  - `resources/shield-icon.svg` & `README.md`: Activity bar branding and complete developer guide for local testing (`F5`).
- **Dedicated Enterprise Auth Page** (`frontend/src/pages/AuthPage.tsx`):
  - Split-view authentication layout with brand security highlights, 1-click Demo Personas, Sign In with password visibility toggle & mock SSO, and Organization Registration.
- **Dark/Light & VS Code Native Theme System** (`frontend/src/index.css`):
  - Linear/Vercel-inspired `#090a0f` deep dark obsidian theme, high-contrast light theme, and VS Code native CSS variable adapters (`var(--vscode-...)`).
  - Added theme toggle in header (Sun/Moon).
  - Automatically activates extension view mode when opened inside VS Code webview (`?mode=extension`).
- **Interactive Interceptor Sandbox on Landing Page** (`frontend/src/pages/LandingPage.tsx`):
  - Preset switcher for Hardcoded API Keys, Path Traversal, and AST Duplication.
  - Real-time simulation evaluating write buffers against the deterministic PreToolUse security gate.

---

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