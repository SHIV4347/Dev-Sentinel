# Milestone 5 Specification: Documentation Manager & Live Multi-Project Governance

> **Phase**: Advanced Governance Phase
> **Goal**: Enforce living documentation standards, track documentation freshness, and establish DevSentinel as an autonomous regulator across multiple software projects.

---

## 1. Problem Statement & User Mandate

As projects evolve, documentation quickly falls out of sync with active code. AI coding agents often generate new features without updating the changelog, module registry, or architecture guides.

**The DevSentinel Mandate**:
1. DevSentinel must continuously audit its own documentation to ensure 100% currency.
2. DevSentinel must act as an external **regulator** that can be connected to other projects (e.g. internal company repositories, client codebases) to monitor and enforce living documentation standards.

---

## 2. Core Architecture (`modules/docs_manager/`)

```
Project Files & Git History
           │
           ▼
[modules/docs_manager/service.py] ──► Analyzes source changes vs documentation timestamps
           │
           ├──► Identifies Stale Docs (e.g., core/config.py changed without docs update)
           │
           ├──► Detects Missing Changelog Entries
           │
           └──► Injects Ephemeral Warnings via Antigravity PreInvocation / Stop Hooks
```

### Module Responsibilities

1. **`modules/docs_manager/models.py`**:
   - `DocFreshnessStatus`: Enum (`FRESH`, `STALE`, `MISSING`, `ORPHANED`)
   - `DocAuditItem`: File path, associated documentation path, source last modified, doc last modified, status, gap description.
   - `WorkspaceDocAuditResult`: Comprehensive report of documentation health across the workspace.

2. **`modules/docs_manager/service.py`**:
   - `DocumentationManager`:
     - Maps source modules to corresponding documentation files (using `docs/context/module-registry.md`).
     - Detects when source files have newer modification times than their corresponding documentation.
     - Verifies that any PR or task modifying code also includes a diff in `docs/project/changelog.md`.
     - Validates that docstrings exist on all public functions/classes.

3. **Multi-Project Regulatory Engine (`modules/docs_manager/regulator.py`)**:
   - `init_project_governance(target_repo_path: Path) -> None`:
     - Bootstraps `.agents/rules/`, `.agents/hooks.json`, and baseline `docs/` template into any external project.
   - `audit_external_project(target_repo_path: Path) -> WorkspaceDocAuditResult`:
     - Evaluates documentation and standards adherence for any external workspace.

4. **Antigravity Hooks Integration**:
   - **`PreInvocation` Hook (`standards_reminder.py`)**:
     - Automatically active in `.agents/hooks.json`.
     - If documentation is marked `STALE` or `MISSING`, injects an `ephemeralMessage`:
       `"DevSentinel Notice: Documentation in docs/architecture/ is stale relative to recent changes in devsentinel/api/. Please update documentation."`
   - **`Stop` Hook (`doc_enforcer.py`)**:
     - When agent signals task completion, verifies if code was changed without corresponding changelog update.

---

## 3. Success Criteria & Verification

- [ ] Modifying a source file without touching its documentation triggers a `STALE` finding.
- [ ] Running `POST /analyze/docs` returns a complete health matrix of all project docs.
- [ ] DevSentinel can initialize governance in a fresh directory with a single API call or CLI command.
- [ ] PreInvocation hook successfully injects context reminders when documentation lag is detected.