# Milestone 6 Specification: Multi-Agent Platform & Multi-Project Fleet Governance

> **Phase**: Expansion & Platform Extensibility
> **Goal**: Expand DevSentinel from Google Antigravity to support all major AI coding agents, providing a unified CLI and CI/CD fleet regulator.

---

## 1. Multi-Agent Ecosystem Support

While DevSentinel's MVP is deeply integrated with Google Antigravity, its core governance logic (Analyzer, Standards Engine, Registry, Documentation Manager) is completely agent-agnostic.

```
                  ┌───────────────────────────────┐
                  │      DevSentinel Engine       │
                  │  (Analyzer, Standards, Docs)  │
                  └───────────────┬───────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│Google Antigravity│    │   Claude Code    │    │ Cursor / Copilot │
│  (AGENTS.md +    │    │   (CLAUDE.md +   │    │  (.cursorrules + │
│   hooks.json)    │    │    tool hooks)   │    │   CLI watchers)  │
└──────────────────┘    └──────────────────┘    └──────────────────┘
```

### Supported Platforms & Integration Strategy

| AI Agent Platform | Proactive Rules Channel | Reactive Verification Channel |
|---|---|---|
| **Google Antigravity** | `AGENTS.md` + `.agents/rules/*.md` | `.agents/hooks.json` (PreToolUse/PostToolUse) |
| **Claude Code** | `CLAUDE.md` auto-generated from standards | Tool approval hooks + CLI pre-execution wrappers |
| **Cursor IDE** | `.cursorrules` + `.cursor/rules/` | File watcher / language server plugin |
| **GitHub Copilot Workspace** | Copilot instruction files | GitHub Actions PR review gating |

---

## 2. DevSentinel Standalone CLI (`scripts/devsentinel_cli.py`)

A single unified binary/script for local developers and automated CI pipelines:

```bash
# Initialize governance in any project
devsentinel init /path/to/project --preset full

# Run full governance audit
devsentinel audit /path/to/project

# Check only security rules
devsentinel scan /path/to/project --security-only

# Check documentation currency
devsentinel docs check /path/to/project

# Start the local API server and dashboard
devsentinel serve --port 8000
```

---

## 3. Success Criteria & Verification

- [ ] `devsentinel init` successfully provisions governance rules in a foreign project folder.
- [ ] DevSentinel runs as a headless step in GitHub Actions, exiting 1 if critical violations exist.
- [ ] Same standards policies evaluated consistently whether agent is Antigravity or Claude Code.