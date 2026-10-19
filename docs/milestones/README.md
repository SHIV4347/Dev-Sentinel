# DevSentinel — Strategic Milestone Roadmap & Governance Framework

> **Governance Principle**: DevSentinel regulates AI coding agents to ensure high engineering standards, clean architecture, security compliance, reusable code patterns, and living documentation.
>
> **Self-Regulation Mandate**: DevSentinel applies every rule, hook, and standard to its own codebase first before enforcing it on external repositories.

---

## Roadmap Overview

```
[Phase 0: Foundation]            ✅ Complete (48 architecture, standards & workflow files)
        │
        ▼
[Milestone 1: Security Gate]     ✅ Complete (Pre/PostToolUse hooks, secret scanner, Bandit)
        │
        ▼
[Milestone 2: Analyzer & Engine] ✅ Complete (Workspace layout, standards AST evaluators, FastAPI)
        │
        ▼
[Milestone 3: Reusable Registry] ⏳ Planned (AST component indexing, discovery API, deduping)
        │
        ▼
[Milestone 4: Reporter & UI]     ⏳ Planned (React+Vite dashboard, live metrics, violation views)
        │
        ▼
[Milestone 5: Doc Governance]    ⏳ Planned (Freshness tracking, stale doc alerts, multi-project)
        │
        ▼
[Milestone 6: Multi-Agent Hub]   ⏳ Planned (Claude Code, Cursor, Copilot adapters & CLI)
```

---

## Milestone Directory Index

| Document | Focus | Status |
|---|---|---|
| [`milestone-1-security-gate-hook.md`](./milestone-1-security-gate-hook.md) | Security Gate Hook, Secret Patterns, Bandit, Core Utilities | ✅ Complete (23 Tests, 83% Cov) |
| [`milestone-2-analyzer-and-standards-engine.md`](./milestone-2-analyzer-and-standards-engine.md) | Workspace Analysis, AST Standards Engine, FastAPI API | ✅ Complete (37 Tests, 87% Cov) |
| [`milestone-3-reusable-code-registry.md`](./milestone-3-reusable-code-registry.md) | Component Indexing, Search API, Duplicate Prevention | ⏳ Detailed Plan Ready |
| [`milestone-4-compliance-reporter-and-dashboard.md`](./milestone-4-compliance-reporter-and-dashboard.md) | Web UI, Violation Aggregation, Developer Dashboard | ⏳ Detailed Plan Ready |
| [`milestone-5-documentation-manager-and-governance.md`](./milestone-5-documentation-manager-and-governance.md) | Living Documentation, Freshness Engine, Multi-Project Regulation | ⏳ Detailed Plan Ready |
| [`milestone-6-multi-project-and-multi-agent-extensibility.md`](./milestone-6-multi-project-and-multi-agent-extensibility.md) | Multi-Agent Adapters, CI/CD CLI, Cross-Repo Fleet Governance | ⏳ Detailed Plan Ready |

---

## How DevSentinel Regulates Other Projects

DevSentinel operates in two regulatory modes:

1. **Integrated Agent Governance (Antigravity Hooks & Rules)**:
   - Target project includes `.agents/rules/` pointing to DevSentinel standards.
   - Target project `.agents/hooks.json` points to DevSentinel security gate and standards evaluator.
   - Any agent attempting to write hardcoded secrets or unannotated code is intercepted in real time.

2. **Autonomous Regulatory Daemon / API Service**:
   - DevSentinel runs as a background service (`uvicorn devsentinel.api.main:app`).
   - Analyzes target project directories via `POST /analyze/workspace`, `POST /analyze/security`, and `POST /analyze/standards`.
   - Generates compliance reports and documentation freshness diagnostics.