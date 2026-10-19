# Debugging Workflow — DevSentinel

---

## When to Use This Guide

Use this guide when:
- A test is failing unexpectedly.
- A hook script is not behaving as expected.
- The API returns unexpected results.
- A governance rule is producing false positives or negatives.

---

## Step 1: Reproduce the Issue

Before investigating, reproduce the issue reliably.

- Identify the exact input that triggers the bug.
- Write a minimal reproduction case.
- If it is a hook issue, capture the JSON payload sent to stdin.

## Step 2: Read Before Touching Code

- Read the relevant module's source code.
- Read any related tests to understand expected behavior.
- Check if the behavior is documented in architecture docs.

Do not modify code before understanding what it is supposed to do.

## Step 3: Isolate the Problem

- Identify which layer the problem is in: API, service, repository, core utility, or hook script.
- Add targeted logging to narrow the location.
- Write a failing test that reproduces the bug.

## Step 4: Fix and Verify

- Apply the minimal correct fix.
- Verify the failing test now passes.
- Verify no other tests have broken.
- Run the full test suite.

## Step 5: Write a Regression Test

Every bug fix must include a regression test that would have caught the bug. No exceptions.

## Step 6: Document if Needed

If the bug revealed a gap in the architecture or a missing standard:
- Update `docs/architecture/architecture-decisions.md` if an architectural constraint was unclear.
- Update `docs/standards/` if the standard was ambiguous.
- Update `docs/project/changelog.md` with the fix.

---

## Common Hook Script Issues

### Hook script not receiving expected stdin

- Check that the hook event type is correct (`PreToolUse` vs `PostToolUse`).
- Verify the matcher regex matches the tool name.
- Print raw stdin during development: `import sys; raw = sys.stdin.read(); print(raw, file=sys.stderr)`.

### Hook script timeout

- Hook scripts must complete within 30 seconds (default).
- Check for blocking subprocess calls.
- Use `timeout` parameter in `subprocess.run`.

### Hook decision not taking effect

- Verify stdout JSON has the exact required fields (`decision`, `reason`).
- Check for extra output to stdout that corrupts the JSON.
- All diagnostic output must go to stderr, not stdout.

---

## Common FastAPI Issues

### 422 Unprocessable Entity

- The request body does not match the Pydantic model schema.
- Check the response body for field-level validation errors.
- Verify the model uses the correct field types.

### Module import error on startup

- Check for circular imports between modules.
- Verify virtual environment is activated and dependencies are installed.
