# DevSentinel UI Architecture & Design System

This document specifies the frontend architecture, design tokens, dual form factor execution modes, editor bridge contract, and accessibility standards for DevSentinel.

---

## 1. Design Tokens & Philosophy

DevSentinel follows a calm, deterministic, evidence-first design philosophy inspired by Linear, Vercel, Supabase, and Stripe developer tools.

### Color Tokens (CSS Variables)

| Token | Dark Mode (Default) | Light Mode | Description |
|---|---|---|---|
| `--bg-canvas` | `#080b11` | `#f8fafc` | Deep background canvas (near-black, not pure `#000`) |
| `--bg-surface` | `#0e131f` | `#ffffff` | Sidebar, header, and elevated container backgrounds |
| `--bg-card` | `#121929` | `#f1f5f9` | Card surfaces, interactive items, and tables |
| `--bg-card-hover` | `#162034` | `#e2e8f0` | Hover states on interactive list items |
| `--border-subtle` | `rgba(255,255,255,0.08)` | `rgba(15,23,42,0.08)` | 1px hairline border separating components |
| `--border-strong` | `rgba(255,255,255,0.16)` | `rgba(15,23,42,0.16)` | Active borders, focus rings, and elevated modals |
| `--text-primary` | `#f8fafc` | `#0f172a` | High-contrast headers and primary text |
| `--text-secondary` | `#94a3b8` | `#475569` | Body text, descriptions, and metadata |
| `--text-muted` | `#64748b` | `#94a3b8` | Subtitles, disabled states, and timestamps |
| `--brand-primary` | `#6366f1` | `#6366f1` | Indigo brand accent |

### Semantic Severity Tokens

Severity is never communicated by color alone. Every severity display pairs a distinct icon with its label:
- **CRITICAL**: `#ef4444` (`ShieldAlert` icon)
- **HIGH**: `#f97316` (`AlertTriangle` icon)
- **MEDIUM**: `#f59e0b` (`AlertCircle` icon)
- **LOW / INFO**: `#64748b` (`Info` icon)
- **PASS**: `#10b981` (`ShieldCheck` icon)

### Information Density (`data-density`)

- **Comfortable** (`data-density="comfortable"`):
  - Row height: 40px
  - Typography: 14px text
  - Padding: 8px 12px
- **Compact** (`data-density="compact"`):
  - Row height: 28px
  - Typography: 12px text
  - Padding: 4px 8px
  - Automatically activated in Extension Dock mode.

---

## 2. Dual Form Factor Execution

DevSentinel operates in two distinct modes driven by `useAppMode()`:

```
                  ┌──────────────────────┐
                  │ URL Query Detection   │
                  │ ?mode=extension      │
                  └──────────┬───────────┘
                             │
            ┌────────────────┴────────────────┐
            ▼                                 ▼
┌─────────────────────────┐       ┌─────────────────────────┐
│ Web Mission Control     │       │ IDE Extension Dock      │
│ (Desktop 1440px / Resp) │       │ (Sidebar 280px-420px)   │
│ - Collapsible Sidebar   │       │ - 36px Compact Header   │
│ - Full HealthGauge      │       │ - MiniGauge (22px)      │
│ - Cmd+K Command Palette │       │ - Severity Filters      │
│ - Interactive Lab       │       │ - postMessage Bridge    │
└─────────────────────────┘       └─────────────────────────┘
```

### VS Code Extension Mode (`data-mode="extension"`)
When `?mode=extension` is detected:
1. `document.documentElement` receives `data-mode="extension"` and `data-density="compact"`.
2. Color tokens map to native VS Code CSS variables:
   - `--bg-canvas: var(--vscode-sideBar-background, #181818);`
   - `--bg-surface: var(--vscode-editor-background, #1e1e1e);`
   - `--bg-card: var(--vscode-input-background, #252526);`
   - `--text-primary: var(--vscode-editor-foreground, #cccccc);`
   - `--text-secondary: var(--vscode-descriptionForeground, #999999);`
   - `--border-subtle: var(--vscode-panel-border, rgba(128,128,128,0.2));`
   - `--border-strong: var(--vscode-focusBorder, #007acc);`
3. Background mesh grids and marketing chrome are stripped away.

---

## 3. Editor Bridge Contract (`src/lib/editorBridge.ts`)

The webview and host editor communicate via a strictly typed `postMessage` protocol:

### Outgoing Events (Webview → Host Editor)
- **`devsentinel:openFile`**: Instructs the editor to open a file and jump directly to an offending line:
  ```typescript
  {
    type: 'devsentinel:openFile',
    path: string,
    line: number,
    column?: number
  }
  ```
- **`devsentinel:copyPrompt`**: Copies ready-to-paste agent prompt instructions and notifies host:
  ```typescript
  {
    type: 'devsentinel:copyPrompt',
    prompt: string
  }
  ```
  *(Always falls back to direct `navigator.clipboard.writeText` when outside an iframe).*

### Incoming Events (Host Editor → Webview)
- **`devsentinel:refresh`**: Triggers a live compliance scan (e.g., when the developer saves a file).
- **`devsentinel:theme`**: Propagates editor theme switches (`light` | `dark`).

---

## 4. Accessibility & Quality Standards

- **WCAG AA Contrast**: All text exceeds 4.5:1 contrast against surface backgrounds.
- **Visible Focus Rings**: Clean 2px brand focus rings on `:focus-visible`.
- **Keyboard Navigation**:
  - `Cmd+K` / `Ctrl+K`: Opens the universal Command Palette from any screen.
  - Arrow keys: Navigate through findings, tabs, and command palette items.
  - Escape: Closes modals and palettes.
- **Tabular Numerals**: Numeric metrics and counters use `.tabular-nums` (`font-variant-numeric: tabular-nums`) to prevent layout jitter.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` by disabling transitions and animations.

