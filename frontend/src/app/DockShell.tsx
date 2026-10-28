import React, { useState, useEffect } from 'react';
import { ComplianceReport } from '../types/api';
import {
  MiniGauge,
  FindingAccordion,
  EmptyState,
  FindingRowSkeleton,
} from '../components/ui';
import { editorBridge } from '../lib/editorBridge';
import { useAuth } from '../context/AuthContext';
import {
  RotateCw,
  Sparkles,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import { api } from '../lib/api/client';

interface DockShellProps {
  report: ComplianceReport | null;
  loading: boolean;
  onRefresh: () => void;
  onOpenFull?: () => void;
}

export const DockShell: React.FC<DockShellProps> = ({
  report,
  loading,
  onRefresh,
  onOpenFull,
}) => {
  const { isAuthenticated, loginWithDemo, activeWorkspace } = useAuth();

  const [activeTab, setActiveTab] = useState<'findings' | 'registry' | 'docs' | 'fleet'>('findings');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [registryItems, setRegistryItems] = useState<any[]>([]);
  const [loadingRegistry, setLoadingRegistry] = useState(false);
  const [lastScanTime, setLastScanTime] = useState<string>('Just now');

  // Subscribe to editor events (refresh, theme)
  useEffect(() => {
    const unsub = editorBridge.subscribe((msg) => {
      if (msg.type === 'devsentinel:refresh') {
        onRefresh();
        setLastScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    });
    return unsub;
  }, [onRefresh]);

  // Load compact registry on tab switch
  useEffect(() => {
    if (activeTab === 'registry' && registryItems.length === 0) {
      setLoadingRegistry(true);
      api.getRegistryComponents(1, 10)
        .then((res) => setRegistryItems(res.items))
        .catch(() => {})
        .finally(() => setLoadingRegistry(false));
    }
  }, [activeTab, registryItems.length]);

  const score = report?.health_score?.score ?? 0;
  const grade = report?.health_score?.grade ?? 'C';
  const violations = report?.violations ?? [];

  const counts = {
    CRITICAL: report?.by_severity?.CRITICAL ?? 0,
    HIGH: report?.by_severity?.HIGH ?? 0,
    MEDIUM: report?.by_severity?.MEDIUM ?? 0,
    LOW: (report?.by_severity?.LOW ?? 0) + (report?.by_severity?.INFO ?? 0),
  };

  const filteredViolations = selectedSeverity === 'ALL'
    ? violations
    : violations.filter((v) => v.severity === selectedSeverity);

  // If unauthenticated in extension mode, render a clean compact card
  if (!isAuthenticated) {
    return (
      <div className="p-4 space-y-3 font-sans text-xs text-[var(--text-primary)]">
        <div className="flex items-center gap-2 font-mono font-bold text-sm">
          <MiniGauge score={60} grade="C" />
          <span>DevSentinel Extension</span>
        </div>
        <p className="text-[11px] text-[var(--text-secondary)]">
          Sign in or launch an instant persona to activate deterministic guardrails inside your IDE.
        </p>
        <div className="space-y-1.5 pt-1">
          <button
            onClick={() => loginWithDemo('architect')}
            className="w-full py-2 px-3 rounded-lg border font-semibold text-xs flex items-center justify-between bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]"
          >
            <span>Alex Vance (Architect)</span>
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          </button>
          <button
            onClick={() => loginWithDemo('security')}
            className="w-full py-2 px-3 rounded-lg border font-semibold text-xs flex items-center justify-between bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-red-500/50"
          >
            <span>Elena Rostova (Security)</span>
            <KeyRound className="w-3.5 h-3.5 text-red-400" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-screen flex flex-col font-sans select-none overflow-x-hidden text-xs"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* 1. COMPACT HEADER (36px) */}
      <header
        className="h-9 px-3 border-b flex items-center justify-between shrink-0"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex items-center gap-2 truncate">
          <MiniGauge score={score} grade={grade} size={22} strokeWidth={2.5} />
          <span className="font-bold font-mono text-[11px] truncate text-[var(--text-primary)]">
            {activeWorkspace.split(/[\\/]/).pop() || 'Workspace'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              onRefresh();
              setLastScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            }}
            disabled={loading}
            aria-label="Refresh workspace scan"
            title="Refresh Scan"
            className="p-1 rounded hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {onOpenFull && (
            <button
              onClick={onOpenFull}
              aria-label="Open Full Mission Control"
              title="Open Full Mission Control"
              className="p-1 rounded hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* 2. SUMMARY COUNTERS ROW (Double as Filters) */}
      <div
        className="px-2.5 py-1.5 border-b grid grid-cols-4 gap-1 text-center shrink-0"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((sev) => {
          const count = counts[sev];
          const isSelected = selectedSeverity === sev;

          const colorMap: Record<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW', string> = {
            CRITICAL: 'text-red-400',
            HIGH: 'text-orange-400',
            MEDIUM: 'text-amber-400',
            LOW: 'text-slate-400',
          };

          return (
            <button
              key={sev}
              onClick={() => setSelectedSeverity(isSelected ? 'ALL' : sev)}
              className={`p-1 rounded-md border text-[10px] font-mono transition-all flex flex-col items-center cursor-pointer ${
                isSelected
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-white font-bold'
                  : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}
            >
              <span className={`font-bold tabular-nums text-xs leading-none ${colorMap[sev]}`}>{count}</span>
              <span className="text-[9px] uppercase tracking-wider">{sev.slice(0, 4)}</span>
            </button>
          );
        })}
      </div>

      {/* 3. COMPACT TABS */}
      <div
        className="px-2 py-1 border-b flex items-center justify-between gap-1 shrink-0 font-mono text-[11px]"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <button
          onClick={() => setActiveTab('findings')}
          className={`flex-1 py-1 rounded text-center transition-colors ${
            activeTab === 'findings' ? 'bg-[var(--bg-card)] font-bold text-white' : 'text-[var(--text-muted)] hover:text-white'
          }`}
        >
          Findings ({violations.length})
        </button>
        <button
          onClick={() => setActiveTab('registry')}
          className={`flex-1 py-1 rounded text-center transition-colors ${
            activeTab === 'registry' ? 'bg-[var(--bg-card)] font-bold text-white' : 'text-[var(--text-muted)] hover:text-white'
          }`}
        >
          Registry
        </button>
        <button
          onClick={() => setActiveTab('docs')}
          className={`flex-1 py-1 rounded text-center transition-colors ${
            activeTab === 'docs' ? 'bg-[var(--bg-card)] font-bold text-white' : 'text-[var(--text-muted)] hover:text-white'
          }`}
        >
          Docs
        </button>
        <button
          onClick={() => setActiveTab('fleet')}
          className={`flex-1 py-1 rounded text-center transition-colors ${
            activeTab === 'fleet' ? 'bg-[var(--bg-card)] font-bold text-white' : 'text-[var(--text-muted)] hover:text-white'
          }`}
        >
          Fleet
        </button>
      </div>

      {/* 4. MAIN BODY LIST */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {loading && !report ? (
          <div className="space-y-1.5 p-1">
            <FindingRowSkeleton />
            <FindingRowSkeleton />
            <FindingRowSkeleton />
          </div>
        ) : activeTab === 'findings' ? (
          filteredViolations.length > 0 ? (
            filteredViolations.map((v, i) => (
              <FindingAccordion key={`${v.rule_id}-${i}`} violation={v} />
            ))
          ) : (
            <EmptyState
              title={violations.length === 0 ? 'Clean Workspace' : 'Zero matching filter'}
              description={violations.length === 0 ? 'Zero active guardrail findings.' : 'Select another filter.'}
            />
          )
        ) : activeTab === 'registry' ? (
          loadingRegistry ? (
            <div className="p-4 text-center text-xs text-[var(--text-muted)]">Indexing AST components...</div>
          ) : (
            <div className="space-y-1.5">
              {registryItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg border space-y-1 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-mono font-bold text-[var(--text-primary)] flex items-center justify-between">
                    <span className="truncate">{item.name}</span>
                    <span className="text-[10px] uppercase text-[var(--brand-primary)] shrink-0">
                      [{item.component_type}]
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                    {item.module_path}
                  </div>
                  <button
                    onClick={() =>
                      editorBridge.copyPrompt(
                        `Please reuse existing component '${item.name}' from ${item.module_path} with signature:\n${item.signature}`
                      )
                    }
                    className="w-full mt-1 py-1 rounded bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] text-[10px] font-semibold text-indigo-300 transition-colors"
                  >
                    Copy as Prompt Context
                  </button>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'docs' ? (
          <div className="p-3 text-xs text-[var(--text-secondary)] space-y-2">
            <div className="font-bold text-[var(--text-primary)]">Living Documentation Currency</div>
            <p className="text-[11px] leading-relaxed">
              Docs health engine actively monitors modification drift between code commits and architecture specs.
            </p>
            <div className="p-2 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] font-mono text-[11px]">
              <div>docs/context/project-context.md</div>
              <div className="text-emerald-400 mt-0.5">Status: In Sync</div>
            </div>
          </div>
        ) : (
          <div className="p-3 text-xs text-[var(--text-secondary)] space-y-2">
            <div className="font-bold text-[var(--text-primary)]">Multi-Agent Fleet Status</div>
            <div className="space-y-1 font-mono text-[11px]">
              <div className="p-2 rounded border bg-[var(--bg-card)] border-[var(--border-subtle)] flex justify-between">
                <span>AGENTS.md</span>
                <span className="text-emerald-400">Active</span>
              </div>
              <div className="p-2 rounded border bg-[var(--bg-card)] border-[var(--border-subtle)] flex justify-between">
                <span>CLAUDE.md</span>
                <span className="text-emerald-400">Active</span>
              </div>
              <div className="p-2 rounded border bg-[var(--bg-card)] border-[var(--border-subtle)] flex justify-between">
                <span>.cursorrules</span>
                <span className="text-emerald-400">Active</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. FOOTER (24px) */}
      <footer
        className="h-6 px-3 border-t flex items-center justify-between shrink-0 font-mono text-[10px]"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Guard Active (PreToolUse)</span>
        </div>
        <span>Scan: {lastScanTime}</span>
      </footer>
    </div>
  );
};
