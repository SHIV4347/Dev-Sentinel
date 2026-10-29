export type Tone = "ok" | "warn" | "bad" | "info";

export const feed = [
  { time: "12:42:08", agent: "Claude Code", short: "CC", action: "PreToolUse", file: "src/auth/session.ts", result: "Blocked", tone: "bad" as Tone },
  { time: "12:41:36", agent: "Cursor", short: "Cu", action: "PostToolUse", file: "components/CommandMenu.tsx", result: "Passed", tone: "ok" as Tone },
  { time: "12:40:12", agent: "Copilot", short: "GH", action: "PreInvocation", file: "lib/db/queries.ts", result: "Warning", tone: "warn" as Tone },
  { time: "12:38:55", agent: "Claude Code", short: "CC", action: "PostToolUse", file: "docs/architecture.md", result: "Passed", tone: "ok" as Tone },
  { time: "12:37:19", agent: "Cursor", short: "Cu", action: "PreToolUse", file: "app/api/webhook/route.ts", result: "Blocked", tone: "bad" as Tone },
  { time: "12:35:44", agent: "Google Antigravity", short: "AG", action: "PreToolUse", file: "backend/core/auth.py", result: "Passed", tone: "ok" as Tone },
];

export const issues = [
  { severity: "Critical", title: "Hardcoded API secret detected", path: "src/auth/session.ts:42", rule: "SEC001", tone: "bad" as Tone },
  { severity: "High", title: "Direct database access from service", path: "lib/users/create.ts:18", rule: "ARCH004", tone: "warn" as Tone },
  { severity: "High", title: "Missing test coverage for export", path: "components/ExportMenu.tsx:76", rule: "TEST002", tone: "warn" as Tone },
  { severity: "Medium", title: "Architecture decision record is stale", path: "docs/architecture.md:12", rule: "DOC003", tone: "info" as Tone },
];

export type ModuleKey = "findings" | "simulator" | "registry" | "docs" | "agents" | "analyzer";

export const modules: Record<ModuleKey, {
  eyebrow: string; title: string; description: string;
  stats: [string, string][];
  rows: { tag: string; tone: Tone; title: string; meta: string }[];
}> = {
  findings: {
    eyebrow: "Security & governance", title: "Findings & violations",
    description: "Review, triage, and remediate every policy violation across your repositories.",
    stats: [["Open findings", "18"], ["Critical", "2"], ["Fixed this week", "34"], ["False positives", "3"]],
    rows: [
      { tag: "SEC001", tone: "bad", title: "Hardcoded API secret detected", meta: "src/auth/session.ts:42" },
      { tag: "ARCH004", tone: "warn", title: "Direct database access from service", meta: "lib/users/create.ts:18" },
      { tag: "TEST002", tone: "warn", title: "Missing test coverage for export", meta: "components/ExportMenu.tsx:76" },
      { tag: "DOC003", tone: "info", title: "Architecture decision is stale", meta: "docs/architecture.md:12" },
    ],
  },
  simulator: {
    eyebrow: "Safe playground", title: "Agent simulator lab",
    description: "Test a code change against your governance policies before it reaches an AI agent.",
    stats: [["Rules loaded", "142"], ["Last run", "2m ago"], ["Blocked today", "7"], ["Coverage", "96%"]],
    rows: [
      { tag: "PASSED", tone: "ok", title: "Import follows approved boundary", meta: "src/features/billing.ts" },
      { tag: "BLOCKED", tone: "bad", title: "Secret-like token found in source", meta: "src/config/client.ts" },
      { tag: "WARNING", tone: "warn", title: "No matching component in registry", meta: "components/EmptyState.tsx" },
    ],
  },
  registry: {
    eyebrow: "Reuse intelligence", title: "Component registry",
    description: "Search the indexed codebase before an agent creates another version of what already exists.",
    stats: [["Components", "1,284"], ["Functions", "842"], ["Classes", "214"], ["Lines saved", "18.6k"]],
    rows: [
      { tag: "UTIL", tone: "info", title: "formatCurrency", meta: "lib/formatters/money.ts" },
      { tag: "HOOK", tone: "ok", title: "useWorkspace", meta: "hooks/use-workspace.ts" },
      { tag: "SERVICE", tone: "warn", title: "PolicyEvaluator", meta: "services/policy/evaluator.py" },
      { tag: "UI", tone: "ok", title: "DataTable", meta: "components/data-table.tsx" },
    ],
  },
  docs: {
    eyebrow: "Documentation drift", title: "Docs health",
    description: "Keep architecture decisions and specs synchronized with the code they describe.",
    stats: [["Docs health", "88%"], ["Stale files", "6"], ["Orphaned", "2"], ["Broken links", "1"]],
    rows: [
      { tag: "FRESH", tone: "ok", title: "System overview", meta: "docs/architecture/system-overview.md" },
      { tag: "AGING", tone: "warn", title: "Auth decisions", meta: "docs/adr/004-auth-boundaries.md" },
      { tag: "STALE", tone: "bad", title: "Webhook contract", meta: "docs/integrations/webhooks.md" },
      { tag: "BROKEN", tone: "bad", title: "Release process", meta: "CONTRIBUTING.md" },
    ],
  },
  agents: {
    eyebrow: "Fleet configuration", title: "Multi-agent hub",
    description: "Manage hooks, rules, and synced configuration across every AI platform your team uses.",
    stats: [["Connected", "4"], ["Active hooks", "18"], ["Rules synced", "98%"], ["Provisioned", "Today"]],
    rows: [
      { tag: "LIVE", tone: "ok", title: "Google Antigravity", meta: "AGENTS.md · PreToolUse / PostToolUse" },
      { tag: "LIVE", tone: "ok", title: "Claude Code", meta: "CLAUDE.md · Pre-commit" },
      { tag: "LIVE", tone: "ok", title: "Cursor", meta: ".cursorrules · PostToolUse" },
      { tag: "LIVE", tone: "ok", title: "GitHub Copilot", meta: ".github/copilot-instructions.md" },
    ],
  },
  analyzer: {
    eyebrow: "Repository intelligence", title: "Project analyzer",
    description: "Understand architecture, complexity, ownership, and risk across your repositories.",
    stats: [["Files", "3,912"], ["Avg complexity", "6.2"], ["Hotspots", "11"], ["Owners", "23"]],
    rows: [
      { tag: "HOT", tone: "bad", title: "Auth module — high churn", meta: "src/auth/* · 42 commits / 7d" },
      { tag: "COMPLEX", tone: "warn", title: "Payments reconciler", meta: "services/payments/reconcile.ts" },
      { tag: "STABLE", tone: "ok", title: "Design system", meta: "components/ui/*" },
      { tag: "ORPHAN", tone: "info", title: "Legacy exporter", meta: "lib/legacy/export.ts" },
    ],
  },
};

export const toneText: Record<Tone, string> = {
  ok: "text-success",
  warn: "text-warning",
  bad: "text-destructive",
  info: "text-info",
};

export const toneChip: Record<Tone, string> = {
  ok: "bg-success/10 text-success border-success/25",
  warn: "bg-warning/10 text-warning border-warning/25",
  bad: "bg-destructive/10 text-destructive border-destructive/25",
  info: "bg-info/10 text-info border-info/25",
};

export const toneDot: Record<Tone, string> = {
  ok: "bg-success",
  warn: "bg-warning",
  bad: "bg-destructive",
  info: "bg-info",
};

