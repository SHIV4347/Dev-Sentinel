import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api/client';
import { WorkspaceDocAuditResult } from '../types/api';
import { RefreshCw, ChevronRight } from 'lucide-react';
import { Button, Chip, PageHeader, Panel } from '../components/sentinel/ui';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';

export const DocsHealthPage: React.FC = () => {
  const { success, error } = useToast();
  const [data, setData] = useState<WorkspaceDocAuditResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedPath, setExpandedPath] = useState<string | null>(null);

  const fetchAudit = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.auditDocs('.');
      setData(res);
      success('Documentation health audit refreshed');
    } catch {
      error('Failed to audit documentation freshness');
    } finally {
      setLoading(false);
    }
  }, [success, error]);

  useEffect(() => {
    fetchAudit();
  }, [fetchAudit]);

  const freshCount = data?.fresh_count ?? 0;
  const staleCount = data?.stale_count ?? 0;
  const missingCount = data?.missing_count ?? 0;
  const total = freshCount + staleCount + missingCount;
  const healthPercent = total > 0 ? Math.round((freshCount / total) * 100) : 100;

  const docItems = data?.items || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Living documentation freshness engine"
        title="Docs health"
        description="Detect code-doc modification timestamp lag, stale architecture guides, and ensure specs match code."
        actions={
          <Button
            onClick={fetchAudit}
            disabled={loading}
            className="gap-2 shadow-sm"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
            Audit workspace docs
          </Button>
        }
      />

      {/* Real Stats Bar directly from documentation audit */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Freshness Score</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {healthPercent}%
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Fresh Docs</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-success">
            {freshCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Stale Specs</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-warning">
            {staleCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Missing Docs</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-destructive">
            {missingCount}
          </div>
        </div>
      </div>

      {/* Docs List */}
      <Panel title="Monitored Architecture & API Guides" subtitle="Timestamp comparison against corresponding source code modules">
        <ul className="-mx-5 divide-y divide-border">
          {docItems.map((doc, idx) => {
            const isFresh = doc.status === 'fresh';
            const isStale = doc.status === 'stale';
            const tone = isFresh ? 'ok' : isStale ? 'warn' : 'bad';
            const key = doc.doc_path || doc.source_path || String(idx);
            const isExpanded = expandedPath === key;

            return (
              <li
                key={key}
                className="transition-colors hover:bg-accent/40"
              >
                <div
                  onClick={() => setExpandedPath(isExpanded ? null : key)}
                  className="flex cursor-pointer items-center gap-4 px-5 py-3.5"
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full',
                      isFresh ? 'bg-success' : isStale ? 'bg-warning' : 'bg-destructive'
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground">
                      {doc.doc_path || doc.source_path}
                    </div>
                    <div className="truncate font-mono text-xs text-muted-foreground">
                      Source: {doc.source_path}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground hidden sm:block font-mono max-w-xs truncate">
                    {doc.gap_description || 'Up to date'}
                  </span>
                  <Chip tone={tone}>{doc.status.toUpperCase()}</Chip>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 text-muted-foreground transition-transform',
                      isExpanded && 'rotate-90'
                    )}
                  />
                </div>

                {/* Drilldown details */}
                {isExpanded && (
                  <div className="bg-surface/50 border-t border-border px-6 py-4 animate-rise space-y-2.5">
                    <div className="text-xs font-mono text-muted-foreground">
                      <div><strong className="text-foreground">Source Module:</strong> {doc.source_path}</div>
                      <div><strong className="text-foreground">Doc Path:</strong> {doc.doc_path || 'None'}</div>
                    </div>
                    {doc.gap_description && (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <div className="eyebrow mb-1">Status Analysis</div>
                        <p className="text-xs text-foreground font-mono leading-relaxed">
                          {doc.gap_description}
                        </p>
                      </div>
                    )}
                    {doc.recommendation && (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <div className="eyebrow mb-1">Recommendation</div>
                        <p className="text-xs text-foreground font-mono leading-relaxed">
                          {doc.recommendation}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}

          {docItems.length === 0 && (
            <li className="px-5 py-12 text-center text-sm text-muted-foreground font-mono">
              {loading ? 'Evaluating document timestamps…' : 'No documentation mappings registered.'}
            </li>
          )}
        </ul>
      </Panel>
    </div>
  );
};
