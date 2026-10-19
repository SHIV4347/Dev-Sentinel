# Milestone 4 Specification: Compliance Reporter & Web Dashboard

> **Phase**: Subsequent Phase (Following Milestone 3)
> **Goal**: Provide visibility into project health, violations, and reusable components through an interactive React dashboard and exportable compliance reports.

---

## 1. System Overview

```
[FastAPI Backend] ──(REST API)──► [React 18 + Vite Frontend]
       │                                     │
       ├── /violations/summary               ├── Dashboard (Metrics & Health Score)
       ├── /analyze/*                        ├── Violations Explorer (Filter, Search)
       ├── /registry/components              ├── Component Registry Browser
       └── /reporter/export                  └── Workspace Inspector
```

---

## 2. Backend Reporter Module (`modules/reporter/`)

1. **`models.py`**:
   - `ComplianceReport`: Full project snapshot including timestamp, score, summary, and itemized findings.
   - `HealthScore`: Weighted calculation (100 - (15 * Critical + 5 * High + 2 * Medium + 1 * Low)).
2. **`service.py`**:
   - `ReporterService`:
     - Generates Markdown reports for pull request comments or automated CI checks.
     - Generates downloadable HTML/JSON audits for team leads.
3. **`api/reporter.py`**:
   - `GET /reporter/compliance`: Overall compliance score and metric breakdown.
   - `GET /reporter/export`: Download report as `.md` or `.html`.

---

## 3. Frontend Application (`frontend/`)

Built with **React 18 + Vite + TypeScript + Vanilla CSS / Modern Design System**:
- **Design Aesthetic**: Modern dark mode with refined glassmorphism, HSL color tokens, Inter font typography, and micro-animations.
- **Shared UI Component Library**:
  - `Button`: Primary, secondary, danger, ghost variants with loading states
  - `Card`: Container with elevation, border glow, and header slots
  - `Badge`: Severity badges (`CRITICAL` red, `HIGH` orange, `MEDIUM` yellow, `LOW` blue, `INFO` zinc)
  - `DataTable`: Paginated, sortable, filterable table
  - `MetricCard`: KPI displays (e.g., "0 Hardcoded Secrets", "94% Type Coverage")
  - `CodeSnippetModal`: Interactive modal highlighting the offending line and suggested remediation

---

## 4. Success Criteria & Verification

- [ ] Web dashboard connects to `http://localhost:8000` and displays real-time workspace metrics.
- [ ] Violations can be filtered by severity and searched by filename.
- [ ] Exporting compliance report produces valid GitHub-flavored Markdown.
- [ ] Frontend builds without TypeScript errors (`npm run build`).