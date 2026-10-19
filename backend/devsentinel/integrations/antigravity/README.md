# Antigravity Integration

This package contains all Google Antigravity-specific integration code for DevSentinel.

## Structure

```
antigravity/
├── hooks/
│   ├── security_gate.py     # PLANNED: PostToolUse hook for hardcoded secret detection
│   └── standards_reminder.py # PLANNED: PreInvocation hook for documentation-first reminder
└── README.md
```

## Hook Protocol

Hook scripts receive a JSON payload on stdin and must write a JSON response to stdout.
All diagnostic output (debug logs, errors) must go to stderr.

See `docs/architecture/backend-architecture.md` for details.
See `.agents/hooks.json` for the hook configuration.

## Current Status

Hook scripts are planned for Milestone 1. The `.agents/hooks.json` file exists but has
`"enabled": false` on all hooks until the scripts are implemented and tested.

## Activation

To activate a hook:
1. Implement the hook script.
2. Write and pass all unit tests for the hook.
3. Change `"enabled": false` to `"enabled": true` in `.agents/hooks.json`.
4. Test end-to-end in a safe environment before use in active development.
