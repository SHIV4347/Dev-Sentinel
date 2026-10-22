# Project Context — DevSentinel

This document provides a concise orientation for developers and AI agents starting work in this repository.

**Read this first. It is designed to be short.**

---

## What Is DevSentinel?

An AI engineering governance platform that runs alongside AI coding agents to enforce software engineering standards, security practices, architecture boundaries, and documentation requirements. It is not itself a coding agent.

**First supported platform**: Google Antigravity.

---

## How Does It Work?

DevSentinel uses two Antigravity integration points:

1. **Rules** (`AGENTS.md`): Loaded into the agent's context and influence its planning decisions before it acts.
2. **Hooks** (`.agents/hooks.json`): Shell scripts that execute at specific agent lifecycle events (e.g., after writing a file) and return structured JSON feedback.

---

## Current Implementation State

**Milestones 0, 1, 2, 3, 4, 5, and 6 are complete.**
- Milestone 0: Foundation, Architecture, AGENTS.md, Standards
- Milestone 1: Security Gate PoC, Secret Pattern Scanner, Bandit AST Analysis
- Milestone 2: Workspace Structure Analyzer, Standards AST Evaluator, FastAPI Server
- Milestone 3: Reusable Code Registry, AST Component Indexer, Discovery API, PreInvocation Hook
- Milestone 4: Compliance Reporter Engine, Export Formats, React 18 + Vite Web Dashboard
- Milestone 5: Documentation Manager, Timestamp Freshness Engine, Multi-Project Regulator, PreInvocation Hook
- Milestone 6: Multi-Agent Platform Hub (Antigravity, Claude Code, Cursor, Copilot), Standalone CLI, SaaS Landing Page, Extension Dock, and Auth Personas.

---

## Key Files to Know

| File | Purpose |
|---|---|
| `AGENTS.md` | Mandatory rules for all AI agents |
| `docs/architecture/system-overview.md` | System design |
| `docs/standards/reusable-components.md` | Shared component registry |
| `docs/context/module-registry.md` | Module responsibilities and locations |
| `docs/context/dependency-map.md` | All project dependencies |
| `docs/project/progress.md` | Current implementation status |
| `docs/project/roadmap.md` | Implementation plan and milestones |
| `.agents/hooks.json` | Antigravity hook configuration |

---

## Module Summary

| Module | Status | Location |
|---|---|---|
| Core Utilities | Implemented: 2026-10-19 | `backend/devsentinel/core/` |
| Agent Integration Layer | Implemented: 2026-10-19 | `backend/devsentinel/integrations/antigravity/` |
| Project Analyzer | Implemented: 2026-10-19 | `backend/devsentinel/modules/analyzer/` |
| Standards Engine | Implemented: 2026-10-19 | `backend/devsentinel/modules/standards/` |
| Reusable Code Registry | Implemented: 2026-10-19 | `backend/devsentinel/modules/registry/` |
| Compliance Reporter | Implemented: 2026-10-19 | `backend/devsentinel/modules/reporter/` |
| Frontend Dashboard | Implemented: 2026-10-19 | `frontend/` |
| Documentation Manager | Implemented: 2026-10-19 | `backend/devsentinel/modules/docs_manager/` |

---

## Immediate Next Step

Implement Milestone 6: Multi-Project & Multi-Agent Extensibility Hub.

1. Implement adapter layer for external agent environments (Claude Code, Cursor, GitHub Copilot).
2. Standalone DevSentinel CLI (`devsentinel scan`, `devsentinel audit`, `devsentinel serve`).
3. Multi-project live monitor and enterprise governance federation.

