import React, { useState } from 'react';
import {
  HealthGauge,
  MiniGauge,
  SeverityBadge,
  VerdictPill,
  LatencyChip,
  MetricCard,
  SeverityBar,
  CopyPromptButton,
  FindingAccordion,
  Tabs,
  CommandPalette,
  CommandAction,
  MetricCardSkeleton,
  FindingRowSkeleton,
  EmptyState,
  ErrorState,
  EngineOfflineState,
  PlatformCard,
  PipelineDiagram,
  ThemeToggle,
  DensityToggle,
  useToast,
} from '../components/ui';
import { Violation } from '../types/api';
import { Shield, Zap, Search, LayoutDashboard, Terminal } from 'lucide-react';

export const DesignSystemPage: React.FC = () => {
  const { success, error, info } = useToast();
  const [activeTab, setActiveTab] = useState('gauges');
  const [cmdOpen, setCmdOpen] = useState(false);

  const mockViolation: Violation = {
    rule_id: 'SEC004',
    message: 'Hardcoded Secret Assignment detected in source code',
    severity: 'HIGH',
    file_path: 'backend/devsentinel/modules/auth/service.py',
    line_number: 34,
    column_number: 1,
    snippet: 'TOKEN_SECRET_KEY = "devsentinel-governance-secret-key-2026-token"',
    recommendation: 'Extract credentials into environment variables via get_settings().',
  };

  const commandActions: CommandAction[] = [
    {
      id: 'cmd-dash',
      title: 'Open Mission Control',
      category: 'Navigation',
      icon: LayoutDashboard,
      shortcut: '⌘D',
      onSelect: () => success('Navigated to Mission Control'),
    },
    {
      id: 'cmd-copy',
      title: 'Copy Compliance Audit Report',
      category: 'Actions',
      icon: Terminal,
      shortcut: '⌘C',
      onSelect: () => success('Audit report copied to clipboard'),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-10 text-[var(--text-primary)]">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b pb-4 border-[var(--border-subtle)]">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-[var(--brand-primary)]" />
            <span>DevSentinel UI Design System</span>
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Deterministic, calm, and evidence-first component registry (Phase 2).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DensityToggle />
          <ThemeToggle />
          <button
            onClick={() => setCmdOpen(true)}
            className="px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold flex items-center gap-1.5 bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card)] transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>Cmd+K</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <Tabs
        tabs={[
          { id: 'gauges', label: 'Gauges & Badges' },
          { id: 'findings', label: 'Findings & Code' },
          { id: 'states', label: 'States & Skeletons' },
          { id: 'fleet', label: 'Fleet & Pipeline' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* TAB 1: GAUGES & BADGES */}
      {activeTab === 'gauges' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Health Gauges (Large & Mini)
            </h3>
            <div className="flex flex-wrap items-center gap-8 p-6 rounded-2xl border bg-[var(--bg-card)] border-[var(--border-subtle)]">
              <HealthGauge score={96} grade="A+" rating="Excellent" />
              <HealthGauge score={88} grade="A" rating="Good" />
              <HealthGauge score={76} grade="B" rating="Fair" />
              <HealthGauge score={60} grade="C" rating="Needs Work" />
              <HealthGauge score={45} grade="D" rating="At Risk" />
              <div className="flex items-center gap-3 pl-4 border-l border-[var(--border-subtle)]">
                <MiniGauge score={96} grade="A+" />
                <MiniGauge score={88} grade="A" />
                <MiniGauge score={76} grade="B" />
                <MiniGauge score={60} grade="C" />
                <MiniGauge score={45} grade="D" />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Badges, Verdicts & Latency Chips
            </h3>
            <div className="flex flex-wrap items-center gap-3 p-6 rounded-2xl border bg-[var(--bg-card)] border-[var(--border-subtle)]">
              <SeverityBadge severity="CRITICAL" />
              <SeverityBadge severity="HIGH" />
              <SeverityBadge severity="MEDIUM" />
              <SeverityBadge severity="LOW" />
              <SeverityBadge severity="PASS" />
              <span className="w-px h-6 bg-[var(--border-subtle)]" />
              <VerdictPill verdict="blocked" exitCode={1} />
              <VerdictPill verdict="allowed" exitCode={0} />
              <VerdictPill verdict="rewritten" />
              <span className="w-px h-6 bg-[var(--border-subtle)]" />
              <LatencyChip latencyMs={3.8} />
              <LatencyChip latencyMs={14.2} />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Metric Cards & Stacked Severity Bar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard title="Files Scanned" value={62} subtitle="Python AST analyzed in 0.7s" icon={Zap} />
              <MetricCard title="Total Findings" value={22} subtitle="4 High, 2 Med, 16 Low" badge="Action Req" badgeColor="bg-amber-500/10 text-amber-400 border-amber-500/20" />
              <MetricCard title="PreToolUse Hook" value="Active" subtitle="Exit code 1 vetoes disk write" badge="Deterministic" />
            </div>
            <div className="p-5 rounded-2xl border bg-[var(--bg-card)] border-[var(--border-subtle)]">
              <SeverityBar counts={{ CRITICAL: 0, HIGH: 4, MEDIUM: 2, LOW: 16 }} />
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: FINDINGS & CODE */}
      {activeTab === 'findings' && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Finding Accordion & Interactive Code Block
          </h3>
          <FindingAccordion violation={mockViolation} defaultExpanded />
          <div className="flex items-center gap-3">
            <CopyPromptButton violation={mockViolation} />
            <button
              onClick={() => success('Prompt copied successfully')}
              className="px-3 py-1.5 rounded-lg border text-xs bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card)]"
            >
              Trigger Success Toast
            </button>
            <button
              onClick={() => error('PreToolUse hook blocked write', 'Hardcoded API Key detected in payment.py')}
              className="px-3 py-1.5 rounded-lg border text-xs bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card)]"
            >
              Trigger Error Toast
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: STATES & SKELETONS */}
      {activeTab === 'states' && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Component Skeletons & Fallback States
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </div>
          <FindingRowSkeleton />
          <EmptyState />
          <ErrorState onRetry={() => success('Retrying backend request...')} />
          <EngineOfflineState onReconnect={() => success('Reconnected to engine!')} />
        </div>
      )}

      {/* TAB 4: FLEET & PIPELINE */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          <PipelineDiagram />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PlatformCard
              platform={{
                id: 'antigravity',
                name: 'Google Antigravity',
                badge: 'Full Hooks',
                description: 'Enforces native rules and JSON lifecycle hooks (PreToolUse, PostToolUse).',
                rules_file: 'AGENTS.md + .agents/hooks.json',
                hook_support: 'Pre/PostToolUse',
              }}
              isConfigured
              onPreview={() => info('Previewing AGENTS.md')}
              onProvision={() => success('AGENTS.md generated')}
            />
            <PlatformCard
              platform={{
                id: 'cursor',
                name: 'Cursor IDE',
                badge: 'MDC Rules',
                description: 'Enforces project rules via root .cursorrules and semantic .cursor/rules/*.mdc.',
                rules_file: '.cursorrules',
                hook_support: 'Semantic MDC',
              }}
              onPreview={() => info('Previewing .cursorrules')}
              onProvision={() => success('.cursorrules provisioned')}
            />
          </div>
        </div>
      )}

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        actions={commandActions}
      />
    </div>
  );
};
