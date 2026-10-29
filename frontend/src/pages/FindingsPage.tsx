import React, { useState, useMemo } from 'react';
import { Violation, Severity } from '../types/api';
import { Search, ChevronRight, RefreshCw, Copy, Check } from 'lucide-react';
import { Button, Chip, PageHeader, Panel } from '../components/sentinel/ui';
import { cn } from '../lib/utils';
import { useToast } from '../components/ui/Toast';

interface FindingsPageProps {
  violations: Violation[];
  loading: boolean;
  onRefresh: () => void;
}

export const FindingsPage: React.FC<FindingsPageProps> = ({
  violations,
  loading,
  onRefresh,
}) => {
  const { success } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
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
          v.file_path.toLowerCase().includes(q)
      );
    }
    return list;
  }, [violations, selectedSeverity, searchQuery]);

  const severityTone = (sev: Severity) => {
    switch (sev) {
      case 'CRITICAL':
      case 'HIGH':
        return 'bad';
      case 'MEDIUM':
        return 'warn';
      case 'LOW':
      case 'INFO':
      default:
        return 'info';
    }
  };

  const criticalCount = violations.filter((v) => v.severity === 'CRITICAL').length;
  const highCount = violations.filter((v) => v.severity === 'HIGH').length;
  const mediumCount = violations.filter((v) => v.severity === 'MEDIUM').length;
  const lowCount = violations.filter((v) => v.severity === 'LOW').length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security & standards AST evaluator"
        title="Findings & violations"
        description="Review, triage, and remediate real AST policy violations evaluated across your repository files."
        actions={
          <Button
            onClick={() => {
              onRefresh();
              success('Re-evaluated workspace policies and findings');
            }}
            disabled={loading}
            className="gap-2 shadow-sm"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
            Triage all findings
          </Button>
        }
      />

      {/* Real Stats Row directly from backend violations */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Total Findings</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {violations.length}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Critical Severity</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-destructive">
            {criticalCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">High Severity</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-warning">
            {highCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Medium / Low</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-primary">
            {mediumCount + lowCount}
          </div>
        </div>
      </div>

      {/* Main Panel with Live Search & Filter */}
      <Panel>
        <div className="mb-4 flex flex-col sm:flex-row gap-3">
          <div className="flex h-10 flex-1 items-center gap-2.5 rounded-lg border bg-surface px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter findings by rule ID (e.g. STD004), filename, or message…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground text-foreground"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={cn(
                  'rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer border',
                  selectedSeverity === sev
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-muted-foreground border-border hover:bg-accent hover:text-foreground'
                )}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Findings List */}
        <ul className="-mx-5 divide-y divide-border border-t border-border">
          {filtered.map((item, idx) => {
            const key = `${item.rule_id}-${item.file_path}-${item.line_number || idx}`;
            const isExpanded = expandedId === key;
            const tone = severityTone(item.severity);
            const normalizedPath = (item.file_path || '').replace(/\\/g, '/');

            return (
              <li key={key} className="transition-colors hover:bg-accent/30">
                <div
                  onClick={() => setExpandedId(isExpanded ? null : key)}
                  className="flex cursor-pointer items-center gap-4 px-5 py-4"
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full',
                      tone === 'bad' ? 'bg-destructive' : tone === 'warn' ? 'bg-warning' : 'bg-info'
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground">{item.message}</div>
                    <div className="truncate font-mono text-xs text-muted-foreground">
                      {normalizedPath}
                      {item.line_number ? `:${item.line_number}` : ''}
                    </div>
                  </div>
                  <Chip tone={tone}>{item.rule_id}</Chip>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 text-muted-foreground transition-transform',
                      isExpanded && 'rotate-90'
                    )}
                  />
                </div>

                {/* Drilldown Drawer with real snippet & recommendation */}
                {isExpanded && (
                  <div className="bg-surface/50 border-t border-border px-6 py-4 animate-rise space-y-3">
                    <div className="flex flex-wrap items-center justify-between text-xs font-mono text-muted-foreground gap-2">
                      <span>Severity: <strong className="text-foreground">{item.severity}</strong></span>
                      <span>Target: {normalizedPath}{item.line_number ? `:${item.line_number}` : ''}</span>
                    </div>

                    {item.snippet && (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <div className="eyebrow mb-1">Code Snippet</div>
                        <pre className="text-xs text-foreground font-mono overflow-x-auto leading-relaxed">
                          {item.snippet}
                        </pre>
                      </div>
                    )}

                    {item.recommendation && (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <div className="eyebrow mb-1">Remediation Guidance</div>
                        <p className="text-xs text-foreground font-mono leading-relaxed">
                          {item.recommendation}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const fixPrompt = `Please fix violation ${item.rule_id} in ${normalizedPath}${item.line_number ? `:${item.line_number}` : ''}:\n${item.message}\nGuidance: ${item.recommendation || 'Refactor code to meet engineering standards.'}`;
                          navigator.clipboard.writeText(fixPrompt);
                          setCopiedId(key);
                          success('Agent fix prompt copied to clipboard');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                      >
                        {copiedId === key ? <Check className="h-3.5 w-3.5 text-success mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                        {copiedId === key ? 'Copied!' : 'Copy Agent Fix Prompt'}
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}

          {filtered.length === 0 && (
            <li className="px-5 py-12 text-center text-sm text-muted-foreground font-mono">
              {violations.length === 0 ? 'No open violations found in repository.' : 'No findings match the current filter.'}
            </li>
          )}
        </ul>
      </Panel>
    </div>
  );
};
