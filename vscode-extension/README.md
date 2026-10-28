# DevSentinel VS Code Extension

Deterministic AI Agent Guardrails, AST Reusable Registry, Living Documentation Currency & Multi-Agent Fleet Governance right inside your editor.

---

## Features

- **Activity Bar Dock**: Seamless native sidebar view displaying your project's Health Score, active security interceptions, and AST component catalog.
- **Status Bar Indicator**: Real-time health grade pill (`$(shield) DevSentinel: 94 A+`) in the bottom status bar.
- **Command Palette Integration**:
  - `DevSentinel: Run Workspace Security & Standards Scan`
  - `DevSentinel: Search Reusable Code Components`
  - `DevSentinel: Bootstrap Multi-Agent Governance Rules`
  - `DevSentinel: Check Living Documentation Freshness`
  - `DevSentinel: Open Mission Control Dashboard`
- **1-Click Agent Prompt Injection**: Find reusable functions in the AST registry and inject them directly into your agent chat prompt or editor.
- **Auto-Scan on Save**: Watches file saves and verifies code buffers before persistence.

---

## Extension Settings

- `devsentinel.apiUrl`: Base URL for the DevSentinel backend API (default: `http://localhost:8000`).
- `devsentinel.autoScanOnSave`: Automatically trigger security checks on file save (default: `true`).
- `devsentinel.statusBarEnabled`: Display health indicator in the status bar (default: `true`).

---

## Development & Testing

1. Open the repository root in VS Code.
2. In the `vscode-extension` directory, run:
   ```bash
   npm install
   npm run compile
   ```
3. Press `F5` to launch an **Extension Development Host** window to test live.
