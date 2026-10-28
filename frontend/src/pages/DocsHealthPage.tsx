import React, { useState, useEffect } from 'react';
import { api } from '../lib/api/client';
import { WorkspaceDocAuditResult } from '../types/api';
import { FileCheck, AlertTriangle, CheckCircle2, Clock, RotateCw } from 'lucide-react';
import { MetricCard, EmptyState, ErrorState, MetricCardSkeleton } from '../components/ui';

export const DocsHealthPage: React.FC = () => {
  const [data, setData] = useState<WorkspaceDocAuditResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.auditDocs('.');
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to audit documentation freshness');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
        </div>
        <div className="p-8 rounded-2xl border bg-[var(--bg-card)] border-[var(--border-subtle)] h-64 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAudit} />;
  }

  const items = data?.items ?? [];
  const freshCount = data?.fresh_count ?? 0;
  const staleCount = data?.stale_count ?? 0;
  const missingCount = data?.missing_count ?? 0;
  const changelogOk = data?.changelog_updated ?? false;

  return (
    <div className="space-y-6 text-[var(--text-primary)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Living Documentation Currency
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Detects architectural drift between source code modification timestamps and markdown architecture docs.
          </p>
        </div>

        <button
          onClick={fetchAudit}
          disabled={loading}
          className="px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card)] cursor-pointer"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          <span>Audit Docs</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <MetricCard
          title="Fresh Docs"
          value={freshCount}
          subtitle="Synchronized with latest commits"
          icon={CheckCircle2}
          badge="In Sync"
          badgeColor="bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
        />
        <MetricCard
          title="Stale Docs"
          value={staleCount}
          subtitle="Code modified after docs"
          icon={AlertTriangle}
          badge={staleCount > 0 ? 'Drift Detected' : 'Clean'}
          badgeColor={staleCount > 0 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}
        />
        <MetricCard
          title="Missing Architecture"
          value={missingCount}
          subtitle="Undocumented core modules"
          icon={FileCheck}
          badge={missingCount === 0 ? 'Complete' : 'Needs Docs'}
          badgeColor={missingCount === 0 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}
        />
        <MetricCard
          title="Changelog Currency"
          value={changelogOk ? 'Current' : 'Lags Code'}
          subtitle="docs/project/changelog.md"
          icon={Clock}
          badge={changelogOk ? 'Updated' : 'Pending'}
          badgeColor={changelogOk ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}
        />
      </div>

      {/* Docs Drift Items List */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="p-4 border-b flex items-center justify-between text-xs font-mono font-bold"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <span>Source Module vs Architecture Document</span>
          <span>Freshness Status</span>
        </div>

        {items.length > 0 ? (
          <div className="divide-y divide-[var(--border-subtle)]">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="font-mono font-bold text-[var(--text-primary)] truncate">
                    {item.source_path}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] font-mono truncate">
                    Target: {item.doc_path || 'No associated markdown document'}
                  </div>
                  {item.gap_description && (
                    <div className="text-[11px] text-amber-400">
                      {item.gap_description}
                    </div>
                  )}
                  {item.recommendation && (
                    <div className="text-[11px] text-[var(--text-muted)] italic">
                      Advice: {item.recommendation}
                    </div>
                  )}
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${
                      item.status === 'fresh'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : item.status === 'stale'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-red-500/10 text-red-400 border-red-500/30'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="All Architecture Docs Are Up To Date"
            description="Zero modification timestamp lag was detected between code files and markdown docs."
          />
        )}
      </div>
    </div>
  );
};
