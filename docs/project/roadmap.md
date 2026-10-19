# Roadmap — DevSentinel

---

## Milestone 0: Foundation (Complete)

**Goal**: Establish the project architecture, documentation, engineering standards, and tooling before writing any application code.

**Deliverables**:
- [x] Full documentation structure
- [x] Architecture documentation
- [x] Coding, security, and testing standards
- [x] Reusable component registry format
- [x] Development workflow documentation
- [x] AGENTS.md with mandatory AI agent rules
- [x] Antigravity rules integration (AGENTS.md at project root)
- [x] hooks.json skeleton for Antigravity hook integration
- [x] Project directory structure
- [x] Roadmap and progress tracker
- [x] Requirements and features definitions

**Status**: ✅ Complete

---

## Milestone 1: First Proof of Concept — Security Gate Hook (Complete)

**Goal**: Validate that DevSentinel can detect a hardcoded secret in AI-generated code and return a violation through the Antigravity hook mechanism.

**Deliverables**:
- [x] `backend/devsentinel/core/` package with config, logging, exceptions, responses
- [x] `backend/devsentinel/integrations/antigravity/hooks/security_gate.py` hook script
- [x] `.agents/hooks.json` configured for PostToolUse on `write_to_file`
- [x] Unit tests for security gate (with mock stdin/stdout)
- [x] Integration test: write a file with a hardcoded secret → violation returned
- [x] `pyproject.toml` with Ruff and Bandit configuration
- [x] Python virtual environment setup documented in README
- [x] GitHub Actions CI workflow (lint + test + Bandit)

**Success criterion**: AI agent writes a Python file with `API_KEY = "sk-live-abc123"`. DevSentinel's hook detects it and Antigravity surfaces a violation to the developer.

**Status**: ✅ Complete (23 tests passing)

---

## Milestone 2: Project Analyzer and Standards Engine (Complete)

**Goal**: Implement core analysis capabilities.

**Deliverables**:
- [x] `modules/analyzer/` — workspace structure analysis
- [x] `modules/standards/` — policy loading and rule evaluation
- [x] Policy YAML schema defined
- [x] Initial built-in policies: naming conventions, type annotation check, function length
- [x] FastAPI app skeleton with /health, /analyze, /violations endpoints
- [x] Integration tests for API endpoints

**Status**: ✅ Complete (37 tests passing, 87.5% coverage)

---

## Milestone 3: Reusable Code Registry (Complete)

**Goal**: Enable agents to discover existing shared functionality.

**Deliverables**:
- [x] `modules/registry/` — AST-based Python component indexer (`indexer.py` & `service.py`)
- [x] Registry API endpoints (`/registry/components`, `/registry/search`, `/registry/index`)
- [x] Registry PreInvocation advisory hook (`registry_advisor.py`)
- [x] Integration & unit tests (46 tests passing, 86.3% coverage)

**Status**: ✅ Complete

---

## Milestone 4: Compliance Reporter and Frontend (Complete)

**Goal**: Make violations visible through an interactive web UI and exportable reports.

**Deliverables**:
- [x] `modules/reporter/` — violation aggregation, HealthScore algorithm, and exports
- [x] Reporter API endpoints (`/reporter/compliance`, `/reporter/export`)
- [x] React 18 + TypeScript + Vite frontend scaffolding with Tailwind CSS
- [x] Shared UI component library (`Button`, `Card`, `Badge`, `MetricCard`, `HealthScoreDial`, `Modal`)
- [x] Dashboard page with live SVG circular health gauge and metrics
- [x] Violations explorer with severity/category filters and code modal
- [x] Reusable component registry browser with AST search
- [x] Workspace topology analyzer with language breakdown
- [x] Full compliance audit reports with one-click Markdown/HTML downloads

**Status**: ✅ Complete (53 backend tests, 86.86% coverage, 0 TS build errors)

---

## Milestone 5: Documentation Manager & Multi-Project Governance (Complete)

**Goal**: Track documentation freshness, detect code-doc lag, and establish multi-project governance.

**Deliverables**:
- [x] Documentation freshness detection (source modification timestamps vs doc mtimes + module mapping)
- [x] Changelog currency validation across workspace source files
- [x] Multi-project regulator bootstrapping `AGENTS.md`, `.agents/`, and baseline docs
- [x] Documentation API endpoints (`/docs/audit`, `/docs/init`)
- [x] PreInvocation hook (`standards_reminder.py`) injecting ephemeral stale documentation warnings
- [x] Integration & unit tests (60 tests passing, 86.8% coverage)

**Status**: ✅ Complete (60 backend tests, 86.79% coverage, 0 Ruff errors, 0 Bandit issues)

---

## Post-MVP Milestones (Backlog)

- GitHub Actions integration
- Support for additional AI agent platforms beyond Antigravity
- Custom policy authoring UI
- Multi-project support
- Duplicate code detection
