# Feature Development Guide — DevSentinel

This is a concise checklist for implementing a feature. For the full explanation, see `development-workflow.md`.

---

## Pre-Implementation Checklist

- [ ] Requirement is clearly understood
- [ ] Read `docs/context/project-context.md`
- [ ] Identified affected modules in `docs/context/module-registry.md`
- [ ] Checked `docs/standards/reusable-components.md` for existing utilities
- [ ] Checked architectural decisions for relevant guidance
- [ ] Written a short implementation plan (3-10 bullets)
- [ ] Plan reviewed and approved before writing code

## Implementation Checklist

- [ ] Following coding standards (`docs/standards/coding-standards.md`)
- [ ] Using shared utilities instead of duplicating logic
- [ ] All external inputs validated
- [ ] No hardcoded secrets
- [ ] No arbitrary command execution from user input
- [ ] Proper error handling at all boundaries
- [ ] Structured logging used (no `print()`)

## Post-Implementation Checklist

- [ ] Ruff lint: `ruff check devsentinel/` — passes
- [ ] Ruff format: `ruff format --check devsentinel/` — passes
- [ ] All tests: `pytest tests/ -v` — pass
- [ ] Bandit: `bandit -r devsentinel/` — no HIGH/CRITICAL
- [ ] TypeScript check: `tsc --noEmit` — passes (if frontend changed)
- [ ] Frontend tests: `npm run test` — pass (if frontend changed)

## Documentation Checklist

- [ ] `docs/project/progress.md` updated
- [ ] `docs/context/module-registry.md` updated (if new module)
- [ ] `docs/standards/reusable-components.md` updated (if new shared utility)
- [ ] `docs/architecture/architecture-decisions.md` updated (if significant choice)
- [ ] `docs/project/changelog.md` updated
