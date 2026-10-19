# Milestone 2: Project Analyzer, Standards Engine & API

> **Phase**: Milestone 2 (Completed)
> **Implementation Date**: 2026-10-19
> **Status**: Verified & Operational
> **Test Suite**: 37 Unit & Integration Tests (Coverage: 87.50%)

---

## 1. Objective & Requirements

Milestone 2 elevates DevSentinel from an isolated hook to a comprehensive engineering intelligence layer. It equips DevSentinel with repository layout awareness, declarative standards evaluation, and a centralized REST API service.

### Supported Requirements
- **FR-003 (Project Structure Analysis)**: Automatically detect programming languages, web/backend frameworks, dependency manifests, and directory topology.
- **FR-005 (Standards Engine Policy Evaluation)**: Evaluate source code against declarative YAML policy files and return structured `Violation` objects.
- **FR-006 (Compliance API)**: Expose endpoints returning violations grouped by severity.
- **NFR-003 (Reliability)**: Graceful error handling with standard error envelopes.
- **NFR-004 (Local-First)**: Complete offline execution without external network calls.

---

## 2. Architecture & Modules

```
                        ┌─────────────────────────────────┐
                        │      FastAPI App (api/main.py)  │
                        └───────────────┬─────────────────┘
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           ▼                            ▼                            ▼
┌──────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
│  /analyze/workspace  │    │  /analyze/standards  │    │  /violations/summary │
└──────────┬───────────┘    └──────────┬───────────┘    └──────────┬───────────┘
           │                           │                           │
           ▼                           ▼                           ▼
[WorkspaceAnalyzer]          [StandardsService]          [Violation Aggregator]
- Language mapping           - Policy YAML parser        - Groups by severity
- Framework detector         - AST Evaluator: Naming     - Calculates metrics
- Manifest locator           - AST Evaluator: Types      - Produces audit data
                             - AST Evaluator: Length
```

---

## 3. Implemented Modules

### A. Workspace Structure Analyzer (`devsentinel.modules.analyzer.workspace`)
- [`workspace.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/modules/analyzer/workspace.py):
  - **Language Classification**: Analyzes file extensions across Python, TypeScript, JavaScript, HTML, CSS, Markdown, SQL, Rust, Go, Shell, PowerShell.
  - **Framework Detection via Manifests**: Inspects `package.json`, `pyproject.toml`, and `requirements.txt` to detect frameworks (React, Next.js, Vite, Vue, Express, Tailwind CSS, FastAPI, Django, Flask).
  - **Manifest Discovery**: Identifies dependency files (`pyproject.toml`, `requirements.txt`, `package.json`, `Cargo.toml`, etc.).
  - **Directory Topology**: Maps top-level project folders while ignoring noise (`.venv`, `node_modules`, `__pycache__`, etc.).

### B. Standards Evaluation Engine (`devsentinel.modules.standards`)
- [`models.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/modules/standards/models.py): `RuleDefinition`, `PolicyConfig`, `PolicyEvaluationResult`.
- [`policy_loader.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/modules/standards/policy_loader.py): Parses and validates YAML policies into typed Pydantic models.
- [`.agents/standards.yaml`](file:///C:/Projects/Personel/Dev%20Sentinel/.agents/standards.yaml): Declarative, project-level rules definition.
- **AST Evaluators (`devsentinel/modules/standards/evaluators/`)**:
  - `NamingEvaluator`: Enforces `snake_case` on functions and `PascalCase` on classes.
  - `TypeAnnotationEvaluator`: Enforces explicit parameter annotations and return types on public signatures.
  - `FunctionLengthEvaluator`: Enforces modular function line limits (e.g., max 50 lines).
- [`service.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/modules/standards/service.py): Orchestrates policy evaluation over code buffers, files, and workspaces.

### C. FastAPI Application & REST Routers (`devsentinel.api`)
- [`main.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/api/main.py): Application factory `create_app()`, CORS middleware, and domain exception handlers for `DevSentinelError` and validation errors.
- [`health.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/api/health.py): `GET /health` endpoint.
- [`analyzer.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/api/analyzer.py):
  - `POST /analyze/workspace`: Repository layout and language stats.
  - `POST /analyze/security`: Scan buffers or directories for secrets and Bandit findings.
  - `POST /analyze/standards`: Evaluate code against configured standards policies.
- [`violations.py`](file:///C:/Projects/Personel/Dev%20Sentinel/backend/devsentinel/api/violations.py):
  - `GET /violations/summary`: Aggregated violation metrics grouped by severity.

---

## 4. Verification & Quality Assurance

- **Pytest**: 37/37 tests passing.
- **Coverage**: 87.50% (exceeds 80% threshold).
- **Ruff**: Clean with 0 warnings.
- **Bandit**: 0 vulnerabilities identified across 1,596 lines of code.

---

## 5. Regulatory Application to External Projects

External repositories can be governed by DevSentinel in two ways:
1. **Direct API Analysis**: The DevSentinel daemon scans foreign workspaces via `POST /analyze/workspace` and `POST /analyze/standards`.
2. **Standard Policy Distribution**: Copying `.agents/standards.yaml` and `.agents/hooks.json` into any project enables local Antigravity governance.