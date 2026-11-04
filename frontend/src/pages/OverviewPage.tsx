import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  LockKeyhole,
  AlertTriangle,
  GitBranch,
  ArrowUpRight,
  RefreshCw,
  Check,
  X,
  ChevronRight,
  Download,
} from 'lucide-react';
import { ComplianceReport, AuditEntry, Violation } from '../types/api';
import { Button, Chip, PageHeader, Panel } from '../components/sentinel/ui';
import { EngineOfflineState } from '../components/ui/EngineOfflineState';
import { api } from '../lib/api/client';
import { cn } from '../lib/utils';
import { useToast } from '../components/ui/Toast';

export interface OverviewPageProps {
  report: ComplianceReport | null;
  registryCount: number;
  loading: boolean;
  engineOnline: boolean;
  onRefresh: () => void;
  onExport: (format: 'markdown' | 'html' | 'json') => void;
  onNavigateTab: (tab: any) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  report,
  registryCount,
  loading,
  engineOnline,
  onRefresh,
  onExport,
  onNavigateTab,
}) => {
  const { success, error } = useToast();
  const [exportOpen, setExportOpen] = useState(false);
  const [liveFeed, setLiveFeed] = useState<AuditEntry[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(false);

  // Fetch live audit events directly from backend
  const fetchLiveAuditLog = useCallback(async () => {
    setLoadingFeed(true);
    try {
      const res = await api.getAuditLog(15);
      setLiveFeed(res.entries || []);
    } catch {
      // offline fallback handled by parent
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveAuditLog();
  }, [fetchLiveAuditLog]);

  if (!engineOnline) {
    return <EngineOfflineState onReconnect={onRefresh} />;
  }

  // Derive all metrics purely from live backend report
  const complianceScore = report?.health_score?.score !== undefined
    ? Number(report.health_score.score).toFixed(1)
    : (loading ? '—' : '100.0');
  const totalViolations = report?.total_violations ?? 0;
  const securityGrade = report?.health_score?.grade || (loading ? '—' : totalViolations > 10 ? 'B' : 'A');
  const filesScanned = report?.total_files_scanned ?? 0;

  const metrics = [
    {
      label: 'Compliance Score',
      value: complianceScore,
      delta: `${filesScanned} files scanned`,
      icon: ShieldCheck,
      bar: Math.min(100, Number(complianceScore) || 100),
    },
    {
      label: 'Security Grade',
      value: securityGrade,
      delta: report?.health_score?.rating || (totalViolations === 0 ? 'Optimal' : 'Good'),
      icon: LockKeyhole,
      bar: Math.min(100, Math.max(20, Number(complianceScore) || 100)),
    },
    {
      label: 'Active Violations',
      value: String(totalViolations),
      delta: `${report?.security_violations_count ?? 0} sec · ${report?.standards_violations_count ?? 0} std`,
      icon: AlertTriangle,
      bar: Math.min(100, totalViolations * 5),
    },
    {
      label: 'Indexed Components',
      value: loading ? '—' : String(registryCount),
      delta: `${registryCount} AST components indexed`,
      icon: GitBranch,
      bar: Math.min(100, Math.max(10, registryCount)),
    },
  ];

  // Dynamically compute defect density across modules from real violations
  const violationsList: Violation[] = report?.violations || [];
  const moduleCounts: Record<string, number> = {};

  violationsList.forEach((v) => {
    const normalized = (v.file_path || '').replace(/\\/g, '/');
    let mod = 'core';
    if (normalized.includes('api/')) mod = 'API';
    else if (normalized.includes('modules/analyzer')) mod = 'Analyzer';
    else if (normalized.includes('modules/standards')) mod = 'Standards';
    else if (normalized.includes('modules/reporter')) mod = 'Reporter';
    else if (normalized.includes('modules/registry')) mod = 'Registry';
    else if (normalized.includes('modules/docs_manager')) mod = 'Docs';
    else if (normalized.includes('integrations/')) mod = 'Integrations';
    else if (normalized.includes('cli/')) mod = 'CLI';
    else if (normalized.includes('frontend/')) mod = 'Frontend';

    moduleCounts[mod] = (moduleCounts[mod] || 0) + 1;
  });

  const topRiskModules = Object.entries(moduleCounts).map(([name, count]) => ({ name, v: count }));
  const maxRisk = Math.max(...topRiskModules.map((m) => m.v), 1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        eyebrow={`Live telemetry / ${report?.workspace_path ? report.workspace_path.split(/[\\/]/).pop() : 'devsentinel'}`}
        title="Mission control"
        description="Engineering governance & real-time telemetry across your AI agent fleet."
        actions={
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Button
                variant="outline"
                onClick={() => setExportOpen(!exportOpen)}
                className="gap-2"
              >
                <Download className="h-4 w-4" /> Export Audit
              </Button>
              {exportOpen && (
                <div className="absolute right-0 top-11 z-40 w-44 rounded-xl border border-border bg-card p-1 shadow-lg animate-rise">
                  <button
                    onClick={() => {
                      onExport('markdown');
                      setExportOpen(false);
                      success('Exporting Markdown report');
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    Markdown (.md)
                  </button>
                  <button
                    onClick={() => {
                      onExport('json');
                      setExportOpen(false);
                      success('Exporting JSON report');
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    JSON (.json)
                  </button>
                  <button
                    onClick={() => {
                      onExport('html');
                      setExportOpen(false);
                      success('Exporting HTML report');
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    HTML Document (.html)
                  </button>
                </div>
              )}
            </div>

            <Button
              onClick={() => {
                onRefresh();
                fetchLiveAuditLog();
                success('Scan initiated across workspace files');
              }}
              disabled={loading}
              className="gap-2 shadow-sm"
            >
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
              Run full scan
            </Button>
          </div>
        }
      />

      {/* Zero State / Onboarding Guide when user has no workspace connected */}
      {report?.is_empty_workspace && (
        <div className="rounded-2xl border border-primary/25 bg-card p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span className="eyebrow text-primary">Onboarding · User Workspace Required</span>
              </div>
              <h2 className="text-lg font-bold text-foreground mt-1">Welcome to DevSentinel Mission Control</h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                Your account is ready. Each user maintains isolated project repositories. Connect your codebase directory in Settings to run real-time static analysis and enforce AI guardrails.
              </p>
            </div>
            <Button
              variant="default"
              onClick={() => onNavigateTab('settings')}
              className="gap-2 shrink-0 text-xs"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Connect Project in Settings
            </Button>
          </div>
        </div>
      )}

      {/* Top 4 Metrics Row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {metrics.map(({ label, value, delta, icon: Icon, bar }, i) => (
          <div
            key={label}
            className="panel p-4 animate-rise shadow-sm"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="eyebrow">{label}</span>
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 font-mono text-3xl font-semibold tracking-tighter text-foreground">
              {value}
            </div>
            <div className="mt-1 text-xs text-primary font-medium">
              {delta}
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${bar}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Main Split: Live Interception Feed & Risk Areas */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Live interception feed"
          subtitle="Real-time events from security_gate_audit.log"
          right={
            <Button
              size="sm"
              variant="ghost"
              onClick={fetchLiveAuditLog}
              disabled={loadingFeed}
              className="text-xs gap-1"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loadingFeed && 'animate-spin')} /> Refresh
            </Button>
          }
        >
          {liveFeed.length > 0 ? (
            <ul className="-mx-5 divide-y divide-border">
              {liveFeed.slice(0, 6).map((f, idx) => {
                const isDenied = f.decision === 'deny' || f.decision === 'BLOCKED';
                const timeStr = f.timestamp
                  ? new Date(f.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                  : 'Recent';

                return (
                  <li
                    key={idx}
                    className="flex items-center gap-3.5 px-5 py-3 transition-colors hover:bg-accent/40"
                  >
                    <span className="hidden font-mono text-xs text-muted-foreground sm:block">
                      {timeStr}
                    </span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-secondary font-mono text-[0.65rem] font-bold text-secondary-foreground">
                      {f.tool ? f.tool.slice(0, 2).toUpperCase() : 'AG'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-foreground">
                        {f.tool || 'Antigravity Gate'}{' '}
                        <span className="font-mono text-xs text-muted-foreground ml-1">
                          {f.event_type || 'PreToolUse'}
                        </span>
                      </div>
                      <div className="truncate font-mono text-xs text-muted-foreground">
                        {f.target_file}
                      </div>
                    </div>
                    <Chip tone={isDenied ? 'bad' : 'ok'}>
                      {isDenied ? <X className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                      {isDenied ? 'BLOCKED' : 'ALLOWED'}
                    </Chip>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-10 text-center text-xs font-mono text-muted-foreground">
              No recent audit events captured in .agents/security_gate_audit.log yet.
            </div>
          )}
        </Panel>

        <Panel
          title="Top risk areas"
          subtitle="Real defect density grouped by codebase module"
          right={<span className="eyebrow">{totalViolations} issues</span>}
        >
          {topRiskModules.length > 0 ? (
            <div className="flex h-48 items-end justify-between gap-3 pt-6 pb-2">
              {topRiskModules.map((item) => {
                const heightPct = Math.round((item.v / maxRisk) * 110);
                return (
                  <div key={item.name} className="flex flex-1 flex-col items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{item.v}</span>
                    <div
                      className={cn(
                        'w-full rounded-t-md transition-all duration-500',
                        item.v >= 5 ? 'bg-destructive/80' : 'bg-primary/70'
                      )}
                      style={{ height: `${Math.max(12, heightPct)}px` }}
                    />
                    <span className="text-xs text-muted-foreground font-medium truncate w-full text-center">
                      {item.name}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs font-mono text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Check className="h-6 w-6 text-emerald-600" />
              <span>Clean workspace — No module violations detected.</span>
            </div>
          )}
        </Panel>
      </div>

      {/* Needs Attention / Issues Table */}
      <Panel
        title="Needs attention"
        subtitle="Open policy violations dynamically evaluated from repository AST"
        right={
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onNavigateTab('findings')}
            className="gap-1 text-xs"
          >
            View all {totalViolations} findings <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        }
      >
        {violationsList.length > 0 ? (
          <ul className="-mx-5 divide-y divide-border">
            {violationsList.slice(0, 6).map((i, idx) => {
              const isBad = i.severity === 'CRITICAL' || i.severity === 'HIGH';
              const tone = isBad ? 'bad' : i.severity === 'MEDIUM' ? 'warn' : 'info';
              const normalizedPath = (i.file_path || '').replace(/\\/g, '/');

              return (
                <li
                  key={idx}
                  onClick={() => onNavigateTab('findings')}
                  className="group flex cursor-pointer items-center gap-4 px-5 py-3.5 transition-colors hover:bg-accent/40"
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full',
                      tone === 'bad' ? 'bg-destructive' : tone === 'warn' ? 'bg-warning' : 'bg-info'
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {i.message}
                    </div>
                    <div className="truncate font-mono text-xs text-muted-foreground">
                      {normalizedPath}{i.line_number ? `:${i.line_number}` : ''}
                    </div>
                  </div>
                  <code className="hidden font-mono text-xs text-muted-foreground sm:block">
                    {i.rule_id}
                  </code>
                  <Chip tone={tone}>{i.severity}</Chip>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="py-10 text-center text-xs font-mono text-muted-foreground">
            Zero open policy violations. Workspace is fully compliant.
          </div>
        )}
      </Panel>
    </div>
  );
};
