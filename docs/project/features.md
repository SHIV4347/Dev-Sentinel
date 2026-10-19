# Features — DevSentinel

This document describes DevSentinel product features, their status, and scope boundaries.

---

## MVP Features

### Feature 1: Security Gate Hook (First PoC)

**Status**: Planned — implementation approved pending foundation review

**Description**: A PostToolUse hook that fires after Antigravity writes a Python file. The hook runs Bandit on the written file and returns a structured violation if a hardcoded secret is detected. Antigravity surfaces the violation to the developer.

**Scope**:
- Python files only (`.py`)
- Bandit rules: B105, B106, B107 (hardcoded passwords), plus common secret key patterns
- Violation returned to Antigravity as a structured JSON object
- No persistent storage in this feature

**Out of scope for PoC**:
- TypeScript/JavaScript scanning
- Custom policy rules
- Aggregating violations across multiple files

---

### Feature 2: Project Structure Analyzer

**Status**: Planned — Phase 2

**Description**: Scans a workspace and returns a structured description of the project.

**Scope**:
- Detect language by file extensions
- Detect framework by presence of config files (e.g., `pyproject.toml`, `package.json`, `next.config.js`)
- List dependency files found
- Return top-level directory structure summary

---

### Feature 3: Reusable Code Registry

**Status**: Planned — Phase 2

**Description**: Scans Python source files and indexes all public functions and classes. Enables agents to discover existing functionality before creating new code.

---

### Feature 4: Standards Engine

**Status**: Planned — Phase 2

**Description**: Evaluates source code against YAML policy definitions. Initial policies cover naming conventions, type annotation requirements, and function length limits.

---

### Feature 5: Compliance Reporter API

**Status**: Planned — Phase 2

**Description**: REST API that returns current violations for a workspace, grouped by severity.

---

### Feature 6: Frontend Dashboard

**Status**: Planned — Phase 3

**Description**: Web UI showing violation metrics, violation list with filtering, and registry browser.

---

## Post-MVP Features (Backlog)

- GitHub Actions integration
- Support for additional AI agent platforms
- CI/CD violation reports
- Custom policy authoring UI
- Documentation freshness detection
- Duplicate code detection
- Architecture boundary enforcement checks
