import React, { useState, useMemo } from 'react';
import { Violation, Severity } from '../types/api';
import { FindingAccordion, EmptyState } from '../components/ui';
import { Search, Filter, ShieldCheck, ArrowUpDown } from 'lucide-react';

interface FindingsPageProps {
  violations: Violation[];
  loading: boolean;
  onRefresh: () => void;
}

export const FindingsPage: React.FC<FindingsPageProps> = ({
  violations,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'severity' | 'file' | 'rule'>('severity');

  const severityOrder: Record<Severity, number> = {
    CRITICAL: 4,
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
    INFO: 0,
  };

  const filteredAndSorted = useMemo(() => {
    let list = [...violations];

    if (selectedSeverity !== 'ALL') {
      list = list.filter((v) => v.severity === selectedSeverity);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (v) =>
          v.rule_id.toLowerCase().includes(q) ||
          v.message.toLowerCase().includes(q) ||
          v.file_path.toLowerCase().includes(q) ||
          (v.recommendation && v.recommendation.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => {
      if (sortBy === 'severity') {
        const orderA = severityOrder[a.severity] ?? 0;
        const orderB = severityOrder[b.severity] ?? 0;
        return orderB - orderA;
      }
      if (sortBy === 'file') {
        return a.file_path.localeCompare(b.file_path);
      }
      if (sortBy === 'rule') {
        return a.rule_id.localeCompare(b.rule_id);
      }
      return 0;
    });

    return list;
  }, [violations, selectedSeverity, searchQuery, sortBy]);

  const severityCounts = useMemo(() => {
    const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
    violations.forEach((v) => {
      if (counts[v.severity] !== undefined) {
        counts[v.severity]++;
      }
    });
    return counts;
  }, [violations]);

  return (
    <div className="space-y-6 text-[var(--text-primary)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Governance Findings Explorer
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Inspect itemized security and architectural violations across workspace files.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[var(--text-muted)]">
            Total: <strong className="text-[var(--text-primary)]">{violations.length}</strong> findings
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="p-4 rounded-2xl border space-y-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search box */}
          <div
            className="w-full md:flex-1 p-2 rounded-xl border flex items-center gap-2 text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by rule ID, file name, message..."
              className="w-full bg-transparent focus:outline-none placeholder-[var(--text-muted)] text-[var(--text-primary)]"
            />
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs font-mono text-[var(--text-muted)] flex items-center gap-1 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-xl border text-xs font-semibold bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none"
            >
              <option value="severity">Severity (Highest)</option>
              <option value="file">File Path</option>
              <option value="rule">Rule ID</option>
            </select>
          </div>
        </div>

        {/* Severity Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-mono text-[var(--text-muted)] mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Severity:</span>
          </span>

          <button
            onClick={() => setSelectedSeverity('ALL')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all ${
              selectedSeverity === 'ALL'
                ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
            }`}
          >
            All ({violations.length})
          </button>

          {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as Severity[]).map((sev) => {
            const count = severityCounts[sev];
            const isSelected = selectedSeverity === sev;

            return (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                }`}
              >
                <span>{sev}</span>
                <span className="text-[10px] opacity-75 tabular-nums font-bold">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-3">
        {filteredAndSorted.length > 0 ? (
          filteredAndSorted.map((v, i) => (
            <FindingAccordion key={`${v.rule_id}-${v.file_path}-${v.line_number}-${i}`} violation={v} />
          ))
        ) : (
          <EmptyState
            title={violations.length === 0 ? 'Workspace is completely clean' : 'No findings match your filter'}
            description={
              violations.length === 0
                ? 'Zero security vulnerabilities or architectural regressions were detected.'
                : 'Try adjusting your search query or severity filter.'
            }
            icon={ShieldCheck}
          />
        )}
      </div>
    </div>
  );
};
