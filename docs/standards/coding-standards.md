# Coding Standards — DevSentinel

These standards apply to all code in the DevSentinel repository, whether written by a human developer or an AI coding agent.

---

## Python Standards

### Version and Tools

- Target Python 3.12+. Use type hints compatible with 3.12 (no `from __future__ import annotations` workarounds needed for most cases).
- Ruff is the single linter and formatter. Do not introduce Black, isort, or Flake8 separately.
- Ruff configuration lives in `pyproject.toml`.

### Formatting

```toml
# pyproject.toml
[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "I", "N", "UP", "S", "B", "A", "C4", "PT"]
ignore = ["E501"]  # Line length is handled by formatter

[tool.ruff.format]
quote-style = "double"
indent-style = "space"
```

### Type Annotations

All public functions and methods must have type annotations.

```python
# Correct
def analyze_file(file_path: Path, policy: Policy) -> AnalysisResult:
    ...

# Incorrect — missing return type
def analyze_file(file_path: Path, policy: Policy):
    ...
```

For complex types, use aliases:
```python
ViolationList = list[Violation]
PolicyMap = dict[str, Policy]
```

### Function Design

- Functions must be small and focused. Target under 40 lines.
- No function should accept more than 4 positional parameters. Use a Pydantic model or dataclass if more data is needed.
- Avoid boolean flag parameters that switch behavior; prefer separate functions.

```python
# Incorrect
def run_analysis(path: Path, deep: bool, include_security: bool) -> Result: ...

# Correct
def run_shallow_analysis(path: Path) -> Result: ...
def run_deep_analysis(path: Path, include_security: bool = True) -> Result: ...
```

### Exception Handling

- Catch specific exception types, never bare `except:` or `except Exception:` without logging.
- Use custom exception types from `core/exceptions.py`.
- Always log exceptions before re-raising or handling them.

```python
# Correct
try:
    result = parse_config(path)
except FileNotFoundError:
    logger.warning("Config file not found", extra={"path": str(path)})
    raise ConfigurationError(f"Config not found: {path}") from None

# Incorrect
try:
    result = parse_config(path)
except Exception:
    pass
```

### Logging

- Use the project logger from `core/logging.py`, not `print()`.
- Pass structured context as `extra={}` keyword, not as f-string interpolation in the message.

```python
# Correct
logger.info("Violation found", extra={"rule": rule_id, "file": str(file_path)})

# Incorrect
logger.info(f"Violation found: {rule_id} in {file_path}")
```

### Pydantic Models

- Use Pydantic v2 for all data validation and API contracts.
- Models live in `models.py` files within each module.
- Use `model_validator` for cross-field validation.
- Do not use mutable default values (`[]`, `{}`) in model fields; use `default_factory`.

```python
from pydantic import BaseModel, Field

class Violation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    rule_id: str
    severity: Literal["critical", "high", "medium", "low", "info"]
    file_path: Path
    line_number: int | None = None
    message: str
    recommendation: str | None = None
```

### Imports

- Standard library first, third-party second, local modules third.
- Ruff's `isort` rules enforce this automatically.
- Avoid star imports (`from module import *`).

---

## TypeScript / React Standards

### TypeScript Configuration

`tsconfig.json` must include:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

### Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Component | PascalCase | `ViolationCard` |
| Hook | camelCase, `use` prefix | `useViolations` |
| Utility function | camelCase | `formatTimestamp` |
| Type/Interface | PascalCase | `ViolationItem` |
| Constant | SCREAMING_SNAKE_CASE | `MAX_PAGE_SIZE` |
| File: component | PascalCase | `ViolationCard.tsx` |
| File: hook | camelCase | `useViolations.ts` |
| File: utility | camelCase | `formatTimestamp.ts` |

### Component Rules

- Use functional components with hooks.
- Every component must have an explicit `Props` interface.
- Prefer named exports.

```tsx
interface ViolationCardProps {
  violation: ViolationItem;
  onDismiss?: (id: string) => void;
}

export function ViolationCard({ violation, onDismiss }: ViolationCardProps) {
  ...
}
```

### Avoid

- `any` type — use `unknown` and narrow explicitly.
- Class components.
- Direct API calls in component render functions.
- `useEffect` for data fetching — use React Query.
- Inline styles for layout — use Tailwind.

---

## Naming Conventions (Universal)

### Files and Directories

- Python: `snake_case`
- TypeScript/React: Components → `PascalCase.tsx`; utilities/hooks → `camelCase.ts`
- Documentation: `kebab-case.md`
- Test files: mirror source file name with `.test.` or `_test.` suffix

### Symbols

| Context | Convention |
|---|---|
| Python function / method | `snake_case` |
| Python class | `PascalCase` |
| Python constant | `SCREAMING_SNAKE_CASE` |
| TypeScript function | `camelCase` |
| TypeScript class / component | `PascalCase` |
| TypeScript constant | `SCREAMING_SNAKE_CASE` |
| API route | `kebab-case` (`/analysis-runs`) |
| Database table | `snake_case` (`analysis_runs`) |

### Descriptive Naming

- Prefer full words over abbreviations. `analyze_workspace` not `anl_ws`.
- Boolean variables should read as questions: `is_valid`, `has_violations`, `should_abort`.
- Collection variables should be plural: `violations`, `file_paths`, `policies`.

---

## Commit Message Conventions

Follow Conventional Commits format:

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `security`

Examples:
```
feat(standards): add hardcoded secret detection rule
fix(hooks): handle missing stdin gracefully in security gate hook
docs(architecture): document database design decisions
security(api): validate file path inputs to prevent traversal
```
