# System Overview — DevSentinel

## Purpose

DevSentinel is an AI engineering governance platform. Its purpose is to enforce software engineering standards, project architecture, security practices, documentation requirements, and reusable code strategies on AI coding agents operating within a software project.

DevSentinel is not itself a coding agent. It is a governance layer that wraps around coding agents.

---

## Core Design Principle

Governance should be applied as close to code generation as possible — not only discovered after a pull request review. DevSentinel intercepts agent actions, evaluates them against project policies, and returns structured feedback before violations propagate.

---

## System Context

```
Developer
    |
    v
AI Coding Agent (e.g., Google Antigravity)
    |
    +--[hooks]---------> DevSentinel Agent Integration Layer
    |                        |
    |                        +--> Standards Engine
    |                        |       (evaluates code against policies)
    |                        |
    |                        +--> Security Scanner
    |                        |       (runs Bandit, detects hardcoded secrets)
    |                        |
    |                        +--> Reusable Code Registry
    |                                (checks for duplicate implementations)
    |
    +--[rules/context]-> AGENTS.md + docs/context/
                             (influences agent planning before it acts)
    |
    v
Source Code + Documentation
```

The developer uses an AI coding agent to write code. DevSentinel sits between the agent and the codebase, applying governance rules via two integration pathways:

1. **Proactive (Rules/Context)**: `AGENTS.md` and the `docs/context/` documents are loaded by Antigravity into its context, influencing agent planning before any code is written.
2. **Reactive (Hooks)**: Antigravity lifecycle hooks trigger DevSentinel's validation scripts at key execution moments (e.g., after a file is written).

---

## Module Responsibilities

| Module | Responsibility | MVP Priority |
|---|---|---|
| **Project Analyzer** | Parse repository structure, detect languages, frameworks, dependencies | High |
| **Standards Engine** | Load policies, evaluate code, produce structured violations | High |
| **Agent Integration Layer** | Antigravity hook scripts, rules configuration | High (first PoC) |
| **Reusable Code Registry** | Index shared components, detect duplicates | Medium |
| **Documentation Manager** | Track doc freshness, provide task-relevant context | Medium |
| **Compliance Reporter** | Display violations, severity, recommendations | Medium |

---

## Data Flow — First Proof of Concept

The first PoC validates that DevSentinel can detect a hardcoded secret in AI-generated code via the Antigravity hook mechanism.

```
1. Antigravity writes a file via write_to_file tool
2. PostToolUse hook fires
3. Hook script (Python) receives tool call context on stdin (JSON)
4. Hook script runs Bandit on the written file
5. Hook script outputs structured violation JSON on stdout
6. Antigravity receives the violation and surfaces it to the developer
```

---

## Deployment Model (MVP)

DevSentinel runs as a local process alongside the developer's Antigravity session.

- No cloud infrastructure required for MVP.
- No external API calls or LLM integrations.
- All governance logic runs on the developer's machine.
- Results are surfaced via the Antigravity interface.

This is intentional. Keeping the MVP local reduces complexity, cost, and security surface area. Cloud or CI/CD deployment is a post-MVP consideration.

---

## Assumptions

1. The AI agent platform is Google Antigravity, which supports `AGENTS.md` rules loading and `hooks.json` lifecycle hooks.
2. Antigravity's hooks execute shell commands synchronously and communicate via JSON on stdin/stdout.
3. The developer runs DevSentinel governance scripts locally from within the project workspace.
4. DevSentinel does not control or replace the AI agent — it adds a governance overlay.

---

## Known Constraints (MVP)

- Only Google Antigravity is supported in the first phase.
- Hook scripts run synchronously and block the agent loop; they must be fast.
- DevSentinel cannot intercept agent reasoning — only tool executions.
- No multi-project or multi-tenant support in MVP.
