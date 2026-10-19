# Code Review Standards — DevSentinel

---

## Review Scope

Every pull request must be reviewed against these criteria before merging.

---

## Checklist

### Correctness
- [ ] Does the code do what the requirement says?
- [ ] Are edge cases handled?
- [ ] Are error conditions handled at every boundary?

### Architecture
- [ ] Does it respect module boundaries?
- [ ] Does it follow the layered architecture (API → Service → Repository)?
- [ ] Were any circular dependencies introduced?
- [ ] Was a new dependency introduced without documentation?

### Reuse
- [ ] Were any existing shared utilities duplicated instead of reused?
- [ ] Was any new shared utility created without being registered in `docs/standards/reusable-components.md`?

### Security
- [ ] Are all external inputs validated?
- [ ] Are file paths from external sources sanitized?
- [ ] Are no secrets hardcoded?
- [ ] Does Bandit pass with no HIGH/CRITICAL findings?

### Testing
- [ ] Are there tests for the new behavior?
- [ ] Do all tests pass?
- [ ] Is there a regression test for any bug fix?

### Documentation
- [ ] Is `docs/project/progress.md` updated?
- [ ] Is `docs/context/module-registry.md` updated if a new module was added?
- [ ] Is `docs/standards/reusable-components.md` updated if new shared utilities were added?
- [ ] Is `docs/project/changelog.md` updated?

### Code Quality
- [ ] Functions are small and focused.
- [ ] Names are descriptive and follow conventions.
- [ ] No dead code.
- [ ] No commented-out code blocks.
- [ ] Logging is structured (no `print()`).

---

## Reviewer Behavior

- Be specific in feedback. "This is wrong" is not useful; "This function accepts an unsanitized file path — use `resolve_safe_path` from `core/validators.py`" is useful.
- Distinguish between must-fix (blocking) and suggestion (non-blocking).
- Approve only when all blocking issues are resolved.
