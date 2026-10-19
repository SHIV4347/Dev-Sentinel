# Testing Standards — DevSentinel

---

## Philosophy

Tests are not an afterthought. They are a first-class part of implementation.

A feature is not complete until its tests pass. A bug fix is not complete until a regression test is added.

Do not claim tests pass unless you have executed them and seen successful output.

---

## Test Stack

- **Backend**: pytest + pytest-cov
- **Frontend**: Vitest + React Testing Library
- **Security**: Bandit (static analysis, not a runtime test framework)
- **API Integration**: pytest with httpx AsyncClient (FastAPI test client)

---

## Test Organization

### Backend

```
backend/tests/
├── unit/
│   ├── modules/
│   │   ├── test_analyzer_service.py
│   │   ├── test_standards_service.py
│   │   └── test_registry_service.py
│   ├── core/
│   │   ├── test_responses.py
│   │   └── test_validators.py
│   └── integrations/
│       └── antigravity/
│           └── test_security_gate.py
├── integration/
│   ├── test_analyze_endpoint.py
│   └── test_violations_endpoint.py
└── conftest.py
```

### Frontend

```
frontend/src/
├── components/shared/Button/
│   └── Button.test.tsx       # Co-located with the component
├── lib/api/
│   └── violations.test.ts    # Co-located with API client module
└── features/violations/
    └── ViolationCard.test.tsx
```

---

## When Tests Are Required

| Situation | Required test type |
|---|---|
| New API endpoint | Integration test (request → expected response) |
| New service function | Unit tests for each logical branch |
| Security-sensitive function | Unit test + Bandit scan |
| Bug fix | Regression unit test reproducing the bug |
| New shared component | Unit test with render + interaction |
| New hook script | Unit test with mock stdin/stdout |
| New utility function | Unit test for all edge cases |

If a function is trivial (e.g., a pure getter with no logic), a test is still encouraged but not strictly required.

---

## Writing Good Tests

### Naming

Test function names must describe what is being tested and what the expected outcome is:

```python
# Correct
def test_resolve_safe_path_raises_when_path_escapes_workspace():
    ...

def test_analyze_file_returns_violation_for_hardcoded_api_key():
    ...

# Incorrect
def test_path():
    ...

def test_analyze():
    ...
```

### Structure (AAA Pattern)

```python
def test_security_gate_detects_hardcoded_secret(tmp_path):
    # Arrange
    file_with_secret = tmp_path / "config.py"
    file_with_secret.write_text('API_KEY = "sk-live-abc123"')

    # Act
    result = run_security_gate(file_path=file_with_secret)

    # Assert
    assert result.has_violations
    assert any(v.rule_id == "security.hardcoded_secret" for v in result.violations)
```

### Mocking

- Mock external I/O (filesystem, network, subprocesses) in unit tests.
- Use `tmp_path` (pytest fixture) for temporary file operations.
- Do not mock the object under test.
- Prefer dependency injection over patching internals.

```python
# Preferred: inject the dependency
def test_service_logs_violation(mock_logger):
    service = AnalyzerService(logger=mock_logger)
    ...

# Acceptable when injection is not feasible
with patch("devsentinel.modules.analyzer.service.subprocess.run") as mock_run:
    mock_run.return_value = CompletedProcess(...)
```

---

## Coverage Requirements

- Backend: Minimum 80% line coverage for non-trivial modules.
- Coverage is measured with `pytest-cov` and reported in CI.
- Do not write empty tests purely to hit coverage targets.

Run coverage locally:
```bash
pytest --cov=devsentinel --cov-report=term-missing backend/tests/
```

---

## Security Testing

### Bandit

Run Bandit on all Python source code:
```bash
bandit -r backend/devsentinel/ -f json -o bandit-report.json
```

- HIGH severity: CI failure, must be fixed before merging.
- MEDIUM severity: Review required; document any suppression.
- LOW severity: Informational; address when practical.

### Input Validation Tests

For any function that accepts external input (file paths, user strings, hook payloads), write explicit tests for:
- Empty input
- Very long input
- Input with path traversal characters (`../`, `..\\`)
- Input with null bytes
- Input with shell special characters

---

## Running Tests Locally

```bash
# Backend
cd backend
python -m pytest tests/ -v

# With coverage
python -m pytest tests/ --cov=devsentinel --cov-report=term-missing

# Frontend
cd frontend
npm run test

# Bandit security scan
bandit -r devsentinel/ -f json
```

---

## CI Requirements

All tests and security scans must pass before a feature branch can be merged to `main`.

CI pipeline (GitHub Actions) must run:
1. Ruff lint and format check
2. pytest (all backend tests)
3. Bandit security scan
4. Frontend test suite (Vitest)
5. TypeScript type check (`tsc --noEmit`)
