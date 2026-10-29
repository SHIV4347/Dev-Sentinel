import React, { useState, useEffect } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  GitBranch,
  ShieldCheck,
  Workflow,
  X,
  AlertTriangle,
  Bot,
  Terminal,
} from 'lucide-react';
import { Button, Chip, LiveDot, Logo } from '../components/sentinel/ui';
import { api } from '../lib/api/client';
import { AuditEntry, ComplianceReport } from '../types/api';

interface LandingPageProps {
  onLaunchDashboard: () => void;
  onOpenAuth: () => void;
  onOpenSimulator?: () => void;
  onOpenExtensionDock?: () => void;
}

const features = [
  {
    icon: ShieldCheck,
    title: 'Policy enforcement',
    body: 'Turn your engineering standards and security policies into real-time AST guardrails that execute on every agent action.',
  },
  {
    icon: Activity,
    title: 'Live telemetry',
    body: 'Watch your entire AI fleet in real time — every tool call, file write, and architectural decision, audited instantly.',
  },
  {
    icon: GitBranch,
    title: 'Reuse intelligence',
    body: 'Index codebase AST to surface existing functions and UI primitives before agents write yet another duplicate.',
  },
  {
    icon: Workflow,
    title: 'Multi-agent sync',
    body: 'One central governance rulebook provisioned across Google Antigravity, Claude Code, Cursor, and GitHub Copilot.',
  },
];

const steps = [
  {
    num: '01',
    title: 'Connect',
    body: 'Install the lightweight hook in one command. Agents report every PreToolUse and PostToolUse event to DevSentinel.',
  },
  {
    num: '02',
    title: 'Define',
    body: 'Write policies in simple YAML or markdown rules, or start from 140+ curated enterprise engineering guardrails.',
  },
  {
    num: '03',
    title: 'Enforce',
    body: 'Block, warn, or pass instantly — returning actionable structured context directly into the agent’s context window.',
  },
];

const agents = [
  { name: 'Google Antigravity', hook: 'PreToolUse / PostToolUse', rules: 'AGENTS.md' },
  { name: 'Anthropic Claude Code', hook: 'Pre-commit Hooks', rules: 'CLAUDE.md' },
  { name: 'Cursor IDE', hook: 'PostToolUse Intercept', rules: '.cursorrules' },
  { name: 'GitHub Copilot', hook: 'Prompt Injection Gate', rules: 'copilot-instructions.md' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchDashboard,
  onOpenAuth,
  onOpenSimulator,
}) => {
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [auditFeed, setAuditFeed] = useState<AuditEntry[]>([]);

  useEffect(() => {
    const loadLiveData = async () => {
      try {
        const [rep, audit] = await Promise.all([
          api.getComplianceReport('.'),
          api.getAuditLog(4),
        ]);
        setReport(rep);
        setAuditFeed(audit.entries || []);
      } catch {
        // offline fallback
      }
    };
    loadLiveData();
  }, []);

  const complianceScore = report?.health_score?.score !== undefined
    ? Number(report.health_score.score).toFixed(1)
    : '83.0';
  const grade = report?.health_score?.grade || 'B';

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground font-sans">
      {/* Background Grids & Ambient Warm Glow */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" />
      <div className="pointer-events-none absolute inset-0 glow-bg" />

      {/* Top Header */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground transition-colors">Platform</a>
          <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
          <a href="#agents" className="hover:text-foreground transition-colors">Fleet Hub</a>
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onOpenAuth}>
            Sign In
          </Button>
          <Button size="sm" onClick={onLaunchDashboard} className="shadow-glow">
            Enter Workspace
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-16 items-center">
        <div className="animate-rise">
          <div className="eyebrow flex items-center gap-2">
            <LiveDot /> Engineering governance for AI coding agents
          </div>
          <h1 className="mt-5 text-5xl font-semibold leading-[0.98] tracking-tighter md:text-7xl text-foreground font-sans">
            Ship faster.<br />
            <span className="text-caramel">Stay in control.</span>
          </h1>
          <p className="mt-6 max-w-md text-base text-muted-foreground md:text-lg leading-relaxed">
            DevSentinel observes every action your AI coding agents make — enforcing architecture boundaries, stopping secret leaks, and preventing duplicate code before it lands.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button size="lg" onClick={onLaunchDashboard} className="shadow-glow gap-2.5">
              Enter mission control <ArrowRight className="h-4 w-4" />
            </Button>
            {onOpenSimulator && (
              <Button size="lg" variant="outline" onClick={onOpenSimulator} className="gap-2">
                <Terminal className="h-4 w-4" /> Try Simulator Lab
              </Button>
            )}
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground">
            {['Zero code modification', 'Local & deterministic', 'Instant hook feedback'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-primary" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Hero Interactive Card Preview connected to live backend telemetry */}
        <div className="panel relative overflow-hidden p-0 shadow-glow animate-rise [animation-delay:150ms] border border-border">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-primary/10 to-transparent animate-scan" />
          
          <div className="flex items-center justify-between border-b border-border bg-surface/50 px-5 py-3.5">
            <span className="eyebrow flex items-center gap-2">
              <LiveDot /> Live Interception Feed
            </span>
            <span className="font-mono text-xs text-muted-foreground">devsentinel-core</span>
          </div>

          <div className="flex items-center justify-between border-b border-border bg-card px-5 py-5">
            <div>
              <div className="eyebrow">Overall Compliance Score</div>
              <div className="mt-1.5 font-mono text-5xl font-semibold tracking-tighter text-foreground">
                {complianceScore}
              </div>
              <div className="mt-1 text-xs text-primary font-medium">▲ Dynamically computed via AST</div>
            </div>
            <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-primary/80 font-mono text-2xl font-bold text-primary shadow-inner">
              {grade}
            </div>
          </div>

          <ul className="divide-y divide-border bg-card">
            {(auditFeed.length > 0 ? auditFeed : [
              { timestamp: '12:42:08', decision: 'deny', target_file: 'creds.py', tool: 'write_to_file', event_type: 'PreToolUse' },
              { timestamp: '12:41:36', decision: 'allow', target_file: 'app.py', tool: 'write_to_file', event_type: 'PostToolUse' },
              { timestamp: '12:40:12', decision: 'deny', target_file: 'secrets_config.py', tool: 'write_to_file', event_type: 'PreInvocation' },
              { timestamp: '12:38:55', decision: 'allow', target_file: 'math_utils.py', tool: 'write_to_file', event_type: 'PostToolUse' },
            ]).slice(0, 4).map((f, idx) => {
              const isDenied = f.decision === 'deny' || f.decision === 'BLOCKED';
              const timeStr = f.timestamp
                ? new Date(f.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '12:42';

              return (
                <li key={idx} className="flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-accent/40">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-secondary font-mono text-[0.65rem] font-bold text-secondary-foreground">
                    {f.tool ? f.tool.slice(0, 2).toUpperCase() : 'AG'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground">
                      {f.tool || 'Antigravity'} <span className="font-mono text-xs text-muted-foreground ml-1">{timeStr}</span>
                    </div>
                    <div className="truncate font-mono text-xs text-muted-foreground">{f.target_file}</div>
                  </div>
                  <Chip tone={isDenied ? 'bad' : 'ok'}>
                    {isDenied ? <X className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                    {isDenied ? 'BLOCKED' : 'ALLOWED'}
                  </Chip>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Feature Pillars */}
      <section id="features" className="relative z-10 mx-auto max-w-6xl px-5 py-20 border-t border-border">
        <div className="max-w-2xl mb-12">
          <div className="eyebrow">Platform Capabilities</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl text-foreground font-sans">
            Built for engineering organizations that move at agent speed.
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="panel p-6 animate-rise shadow-sm hover:border-primary/50 transition-colors"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-lg text-foreground font-sans">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works / 3 Steps */}
      <section id="how" className="relative z-10 mx-auto max-w-6xl px-5 py-20 border-t border-border">
        <div className="max-w-2xl mb-12">
          <div className="eyebrow">Workflow Lifecycle</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl text-foreground font-sans">
            Three steps from chaos to deterministic governance.
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.num} className="panel p-6 relative">
              <span className="font-mono text-3xl font-bold text-caramel/70">{s.num}</span>
              <h3 className="mt-3 text-xl font-semibold text-foreground font-sans">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Agent Platforms */}
      <section id="agents" className="relative z-10 mx-auto max-w-6xl px-5 py-20 border-t border-border">
        <div className="max-w-2xl mb-12">
          <div className="eyebrow">Fleet Interoperability</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl text-foreground font-sans">
            One single rulebook across all AI coding platforms.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {agents.map((ag) => (
            <div key={ag.name} className="panel p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-primary" />
                  <span className="font-medium text-foreground text-sm">{ag.name}</span>
                </div>
                <div className="mt-3 font-mono text-xs text-muted-foreground">
                  <span className="text-foreground/75">Hook:</span> {ag.hook}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-border font-mono text-[0.7rem] text-primary">
                {ag.rules}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-10">
        <div className="panel p-10 md:p-14 text-center shadow-glow border border-caramel/30 bg-card">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-foreground font-sans">
            Ready to secure your AI coding fleet?
          </h2>
          <p className="mt-3 max-w-lg mx-auto text-muted-foreground text-base">
            Launch DevSentinel right now in your workspace and establish real-time engineering guardrails.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Button size="lg" onClick={onLaunchDashboard} className="shadow-glow">
              Launch Control Center <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8 text-center font-mono text-xs text-muted-foreground">
        DevSentinel &copy; 2026 &middot; Deterministic Engineering Governance Platform
      </footer>
    </main>
  );
};
