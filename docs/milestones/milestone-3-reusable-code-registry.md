# Milestone 3 Specification: Reusable Code Registry & Discovery Engine

> **Phase**: Next Phase (Pending Execution)
> **Goal**: Prevent duplicate code creation by AI agents through AST-based component indexing, semantic discovery, and proactive context injection.

---

## 1. Problem Statement

AI coding agents frequently recreate functions and utility classes that already exist in the codebase (e.g., custom HTTP wrappers, date formatters, validation functions, string helpers). This causes code bloat, divergence of bug fixes, and maintenance overhead.

DevSentinel solves this with an authoritative, searchable component registry that indexes public abstractions and feeds them back to the agent before it begins writing code.

---

## 2. Core Architecture & Modules

```
Target Repository
      │
      ▼ (AST Walker)
[modules/registry/indexer.py] ──► Extracts functions, classes, docstrings, signatures
      │
      ▼
[modules/registry/repository.py] ──► In-memory / SQLite catalog
      │
      ├──► [api/registry.py] ──► GET /registry/components, GET /registry/search
      │
      └──► [integrations/antigravity/hooks/registry_advisor.py]
                 ▲
                 └── Injects relevant components via PreInvocation hook
```

### Module Responsibilities

1. **`modules/registry/models.py`**:
   - `ComponentType`: Enum (`FUNCTION`, `CLASS`, `HOOK`, `ENDPOINT`, `MODEL`)
   - `RegistryEntry`:
     - `id`: str
     - `name`: str
     - `component_type`: ComponentType
     - `module_path`: str
     - `file_path`: str
     - `line_number`: int
     - `docstring`: str | None
     - `signature`: str
     - `tags`: list[str]
   - `RegistrySearchResult`: Ranked list of matching components.

2. **`modules/registry/service.py`**:
   - `RegistryService`:
     - `index_workspace(workspace_root: Path) -> int` (number of indexed items)
     - `search(query: str, limit: int = 10) -> list[RegistryEntry]`
     - `detect_duplicates(name: str, signature: str) -> list[RegistryEntry]`

3. **`api/registry.py`**:
   - `GET /registry/components`: List all registered components with pagination
   - `GET /registry/search?q={query}`: Fuzzy/keyword search for components
   - `POST /registry/index`: Trigger re-index of target workspace

4. **`integrations/antigravity/hooks/registry_advisor.py`**:
   - Runs on `PreInvocation`.
   - Inspects the latest developer prompt or task plan for keywords (e.g., "format date", "http client", "validate email").
   - Matches against the Registry and injects an `ephemeralMessage` informing the agent of existing utilities.

---

## 3. Success Criteria & Verification

- [ ] AST indexer indexes all public functions and classes in DevSentinel and target projects.
- [ ] `GET /registry/search?q=safe_path` returns `devsentinel.core.validators.resolve_safe_path`.
- [ ] Agent prompted to "write path validator" receives an injected notice referencing `resolve_safe_path`.
- [ ] 100% test coverage for registry models and service.