# Database Design — DevSentinel

## Philosophy

**Use persistence only where it provides clear value over in-memory or file-based alternatives.**

For the MVP, DevSentinel performs analysis on-demand against the live filesystem. Most data is transient — computed per request and not stored. Persistent storage is introduced only when:

1. Results need to survive application restarts.
2. Historical comparison is a required feature.
3. Users need to track trends over time.

---

## Current Database Decision

**MVP: SQLite via Python's built-in `sqlite3` or SQLAlchemy (without ORM).**

Rationale:
- No external database server to install, configure, or secure.
- Sufficient for single-developer local usage.
- Easy to inspect with standard tools.
- Easy to replace later if multi-user support is required.

If SQLite becomes a bottleneck (e.g., concurrent writes from CI), PostgreSQL can be substituted by changing the connection string and driver only — no schema changes required if SQLAlchemy Core is used correctly.

---

## Schema (MVP — Planned, Not Yet Implemented)

The following schema represents the initial persistence design. It will be created only when a module that requires it is implemented.

### `analysis_runs`

Stores the result of each project analysis run.

```sql
CREATE TABLE analysis_runs (
    id          TEXT PRIMARY KEY,          -- UUID
    workspace   TEXT NOT NULL,             -- Absolute path of analyzed workspace
    started_at  TEXT NOT NULL,             -- ISO8601 timestamp
    completed_at TEXT,                     -- ISO8601 timestamp, NULL if still running
    status      TEXT NOT NULL,             -- 'running', 'completed', 'failed'
    summary     TEXT                       -- JSON blob: file count, language breakdown, etc.
);
```

### `violations`

Stores individual governance violations found during an analysis run.

```sql
CREATE TABLE violations (
    id              TEXT PRIMARY KEY,      -- UUID
    run_id          TEXT NOT NULL REFERENCES analysis_runs(id),
    rule_id         TEXT NOT NULL,         -- e.g., 'security.hardcoded_secret'
    severity        TEXT NOT NULL,         -- 'critical', 'high', 'medium', 'low', 'info'
    file_path       TEXT NOT NULL,         -- Relative path within workspace
    line_number     INTEGER,
    column_number   INTEGER,
    message         TEXT NOT NULL,         -- Human-readable description
    recommendation TEXT,                   -- Suggested correction
    created_at      TEXT NOT NULL
);
```

### `registry_entries`

Stores indexed shared components and utilities.

```sql
CREATE TABLE registry_entries (
    id              TEXT PRIMARY KEY,      -- UUID
    workspace       TEXT NOT NULL,
    component_name  TEXT NOT NULL,
    component_type  TEXT NOT NULL,         -- 'function', 'class', 'component', 'hook'
    file_path       TEXT NOT NULL,
    module          TEXT,                  -- Python module or TS module path
    purpose         TEXT,
    last_scanned_at TEXT NOT NULL,
    UNIQUE(workspace, file_path, component_name)
);
```

---

## What Is Not Stored

- Raw source code (files are read from disk on demand)
- Antigravity conversation transcripts (managed by Antigravity)
- User authentication data (not applicable in MVP)
- Policy definitions (stored in YAML files in the project, not the database)

---

## Database Access Pattern

Database access must follow these rules:

1. All database queries live in `repository.py` files within each module.
2. Service functions call repositories; they do not write SQL.
3. Repositories return domain model objects (Pydantic), not raw database rows.
4. Use parameterized queries always — never f-string or string-concatenated SQL.
5. Transactions are managed at the repository or service layer as appropriate.

---

## Migration Strategy

For MVP, schema is created on first startup via `CREATE TABLE IF NOT EXISTS` statements.

As the schema evolves:
- Migrations will be managed with Alembic (if SQLAlchemy is adopted) or simple versioned SQL scripts.
- Breaking schema changes must be documented in `docs/project/changelog.md`.
- Migration scripts must be tested against existing data before deployment.

---

## Assumptions and Open Questions

1. **Assumption**: Single-user, local execution for MVP — no concurrent writers.
2. **Open**: If CI/CD integration requires concurrent access, SQLite WAL mode or PostgreSQL will be needed.
3. **Open**: Long-term retention policy for analysis runs not yet decided.
4. **Not decided**: Whether to add indexes proactively or wait until query performance is measurable.
