# DevSentinel Documentation

This directory is the authoritative project knowledge base.

Documentation is organized into five areas:

| Directory | Purpose |
|---|---|
| `architecture/` | System design, module responsibilities, architectural decisions |
| `standards/` | Coding conventions, security rules, testing requirements, shared component registry |
| `workflows/` | Development workflow, git conventions, debugging guide, code review standards |
| `project/` | Requirements, features, roadmap, progress tracker, changelog |
| `context/` | Concise project orientation documents optimized for AI agent context loading |

---

## For AI Agents

Load documents in this order (reading only what is relevant to the current task):

1. `context/project-context.md` â€” Start here always
2. `context/module-registry.md` â€” Identify which modules are affected
3. `standards/reusable-components.md` â€” Check existing shared functionality
4. `architecture/<module>.md` â€” Load only for modules you are working in
5. `standards/coding-standards.md` â€” Reference when in doubt about conventions

Do not load all documents at once. Load the minimum needed.

---

## Keeping Documentation Current

Documentation must be updated as part of every feature, not after the fact.

See `standards/documentation-standards.md` for what must be documented and when.


- **Token Consumption & ROI Benchmark**: [docs/project/token-optimization-report.md](./project/token-optimization-report.md) — Empirical proof showing 61% to 71% token reduction through DevSentinel governance.