# Development Workflow — DevSentinel

Every feature or change in DevSentinel must follow this workflow. Do not skip steps.

This workflow applies to human developers and AI coding agents equally.

---

## The 10-Step Feature Workflow

### Step 1: Understand the Requirement

- What is the user or product requirement?
- What problem does this solve?
- What is the expected input and output?
- Are there edge cases or error conditions to handle?
- Is this a new feature, a bug fix, or a refactoring?

Do not proceed if the requirement is ambiguous. Clarify first.

### Step 2: Read Relevant Project Documentation

Read in this order (stop reading when you have enough context):

1. `docs/context/project-context.md` — project-wide orientation
2. `docs/context/module-registry.md` — which modules are affected
3. Architecture docs for the relevant modules
4. `docs/standards/reusable-components.md` — existing shared functionality

Do not read the entire repository. Read what is relevant.

### Step 3: Identify Existing Reusable Functionality

Before writing a single line of code:

- Search for existing implementations that might satisfy the requirement.
- Check `docs/standards/reusable-components.md`.
- If something similar exists, use it or extend it.
- If you plan to create new shared functionality, note it in your implementation plan.

### Step 4: Evaluate Architectural Impact

- Which modules does this feature touch?
- Does it introduce a new dependency?
- Does it require database changes?
- Does it change a public API contract?
- Does it introduce any security considerations?
- Is this consistent with documented architectural decisions?

If the change is architecturally significant, document the decision in `docs/architecture/architecture-decisions.md` before implementing it.

### Step 5: Prepare an Implementation Plan

Write a short implementation plan (3-10 bullet points) before writing code.

The plan must:
- Identify the files to be created or modified
- List any new dependencies introduced
- Note any shared utilities to be created
- Identify the tests to be written

For AI agents: present this plan and confirm before proceeding.

### Step 6: Implement the Smallest Maintainable Solution

- Implement the feature.
- Follow coding standards (`docs/standards/coding-standards.md`).
- Use shared utilities instead of duplicating logic.
- Write code in small, reviewable increments.
- Do not implement features beyond the current requirement (no speculative additions).

### Step 7: Run Tests and Static Analysis

Run all of the following before marking implementation complete:

```bash
# Backend
cd backend

# 1. Ruff lint and format check
ruff check devsentinel/
ruff format --check devsentinel/

# 2. Run all tests
python -m pytest tests/ -v

# 3. Security scan
bandit -r devsentinel/

# Frontend (when applicable)
cd frontend

# 4. TypeScript type check
npx tsc --noEmit

# 5. Run frontend tests
npm run test
```

Do not report a passing result without actually running these commands.

### Step 8: Review Security and Architecture Compliance

- Did any new function accept external input without validation?
- Were any secrets introduced?
- Were any external commands constructed from user input?
- Were any architectural boundaries crossed?
- Were circular dependencies introduced?

Fix any issues found before proceeding.

### Step 9: Update Documentation and Registries

Update the following as applicable:

| Document | When to update |
|---|---|
| `docs/project/progress.md` | After every meaningful completion |
| `docs/context/module-registry.md` | When a new module is added |
| `docs/standards/reusable-components.md` | When a new shared utility is created |
| `docs/architecture/architecture-decisions.md` | When a significant choice is made |
| `docs/project/changelog.md` | For any meaningful change |
| Module `README.md` | When module behavior changes significantly |

### Step 10: Report Results

Provide a completion report including:

1. Files created or modified (with paths)
2. Tests executed and results
3. Static analysis results
4. Documentation updated
5. Known limitations or remaining work
6. Recommended next step

---

## Git Workflow

See `docs/workflows/git-workflow.md` for branching and commit conventions.

In brief:
- Branch from `main` for each feature: `feature/secret-detection-hook`
- Commit with Conventional Commits format
- All tests must pass before merge
- No direct commits to `main`

---

## Special Cases

### Architectural changes

If the implementation requires a change that contradicts a previous ADR, do not proceed silently. Document the new decision, explain why the previous one is being superseded, and obtain approval.

### Security-sensitive features

For any feature that handles external file paths, executes processes, or processes untrusted input:
- Write explicit security tests
- Run Bandit before marking complete
- Have the implementation reviewed against `docs/standards/security-standards.md`

### Breaking changes

If a public API or shared utility interface changes in a backward-incompatible way:
- Document it in `docs/project/changelog.md`
- Update all existing callers in the same commit
- Note any migration steps required
