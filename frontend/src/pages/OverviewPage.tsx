import React from 'react';
import {
  HealthGauge,
  SeverityBar,
  MetricCard,
  FindingAccordion,
  EmptyState,
  MetricCardSkeleton,
  HealthGaugeSkeleton,
  FindingRowSkeleton,
  EngineOfflineState,
} from '../components/ui';
import { ComplianceReport } from '../types/api';
import { Shield, Zap, FileText, Download, RotateCw, AlertTriangle, Layers } from 'lucide-react';

export interface OverviewPageProps {
  report: ComplianceReport | null;
  registryCount: number;
  loading: boolean;
  engineOnline: boolean;
  onRefresh: () => void;
  onExport: (format: 'markdown' | 'html' | 'json') => void;
  onNavigateTab: (tab: string) => void;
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
  if (!engineOnline) {
    return <EngineOfflineState onReconnect={onRefresh} />;
  }

  if (loading && !report) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
        </div>
        <div className="p-8 rounded-2xl border flex items-center justify-center bg-[var(--bg-card)] border-[var(--border-subtle)]">
          <HealthGaugeSkeleton size={160} />
        </div>
        <div className="space-y-2">
          <FindingRowSkeleton />
          <FindingRowSkeleton />
          <FindingRowSkeleton />
        </div>
      </div>
    );
  }

  const score = report?.health_score?.score ?? 0;
  const grade = report?.health_score?.grade ?? 'F';
  const rating = report?.health_score?.rating ?? 'Unknown';
  const totalFiles = report?.total_files_scanned ?? 0;
  const totalViolations = report?.total_violations ?? 0;
  const secViolations = report?.security_violations_count ?? 0;
  const stdViolations = report?.standards_violations_count ?? 0;
  const violations = report?.violations ?? [];

  return (
    <div className="space-y-8 animate-fade-in text-[var(--text-primary)]">
      {/* Top Banner & Quick Controls */}
      <div
        className="p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--severity-pass)] animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--brand-primary)]">
              DevSentinel Live Mission Control
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Engineering Health & Policy Compliance
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Observing workspace AST, active hooks, and live repository telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            <span>Scan Now</span>
          </button>

          <button
            onClick={() => onExport('markdown')}
            className="px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>

          <button
            onClick={() => onNavigateTab('simulator')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 fill-white" />
            <span>Open Sandbox Lab</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Scanned Files"
          value={totalFiles}
          subtitle="Python AST analyzed in <1s"
          icon={FileText}
          onClick={() => onNavigateTab('analyzer')}
        />
        <MetricCard
          title="Total Findings"
          value={totalViolations}
          subtitle={`${secViolations} Security • ${stdViolations} Standards`}
          icon={AlertTriangle}
          badge={totalViolations > 0 ? 'Requires Action' : 'All Clear'}
          badgeColor={totalViolations > 0 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}
          onClick={() => onNavigateTab('findings')}
        />
        <MetricCard
          title="AST Components"
          value={registryCount > 0 ? registryCount : '18+'}
          subtitle="Indexed public utilities"
          icon={Layers}
          onClick={() => onNavigateTab('registry')}
        />
        <MetricCard
          title="Hook Interception"
          value="Sub-5ms"
          subtitle="Deterministic PreToolUse gate"
          icon={Shield}
          badge="Active"
        />
      </div>

      {/* Centerpiece: Large Health Gauge & Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Health Gauge Dial */}
        <div
          className="lg:col-span-5 p-6 rounded-2xl border flex flex-col items-center justify-center text-center space-y-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Overall Health Index
          </div>
          <HealthGauge score={score} grade={grade} rating={rating} size={160} strokeWidth={12} />
          <p className="text-xs text-[var(--text-secondary)] max-w-xs">
            Calculated deterministically from itemized security and architecture deductions.
          </p>
        </div>

        {/* Right: Proportional Severity Distribution */}
        <div
          className="lg:col-span-7 p-6 rounded-2xl border flex flex-col justify-between space-y-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Active Violation Severity Breakdown
              </h3>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {totalViolations} findings
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              Critical issues veto agent tool writes immediately. High and Medium violations guide prompt remediation.
            </p>
            <SeverityBar counts={report?.by_severity ?? {}} total={totalViolations} />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border-subtle)] text-xs font-mono">
            <div className="p-3 rounded-xl border bg-[var(--bg-surface)] border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)] text-[10px] uppercase">Security Findings</div>
              <div className="text-lg font-bold text-red-400 mt-0.5">{secViolations}</div>
            </div>
            <div className="p-3 rounded-xl border bg-[var(--bg-surface)] border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)] text-[10px] uppercase">Standards Findings</div>
              <div className="text-lg font-bold text-indigo-400 mt-0.5">{stdViolations}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Active Findings List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Top Active Findings
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Expand any finding to inspect line code snippets and copy instructed prompts.
            </p>
          </div>
          {violations.length > 5 && (
            <button
              onClick={() => onNavigateTab('findings')}
              className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
            >
              View all {violations.length} findings →
            </button>
          )}
        </div>

        {violations.length > 0 ? (
          <div className="space-y-2.5">
            {violations.slice(0, 5).map((v, i) => (
              <FindingAccordion key={`${v.rule_id}-${i}`} violation={v} defaultExpanded={i === 0} />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
};

