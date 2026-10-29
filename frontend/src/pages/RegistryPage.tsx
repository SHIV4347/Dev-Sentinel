import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  Copy,
  ChevronRight,
  Check,
} from 'lucide-react';
import { RegistryEntry } from '../types/api';
import { api } from '../lib/api/client';
import { Button, Chip, PageHeader, Panel } from '../components/sentinel/ui';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';

export const RegistryPage: React.FC = () => {
  const { success, error } = useToast();
  const [entries, setEntries] = useState<RegistryEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<RegistryEntry | null>(null);
  const [indexing, setIndexing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [totalCatalogCount, setTotalCatalogCount] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadComponents = useCallback(async () => {
    setLoading(true);
    try {
      if (search.trim()) {
        const res = await api.searchRegistry(search.trim(), 50);
        const mapped = res.results.map((r) => r.entry);
        setEntries(mapped);
        setTotalCatalogCount(res.total_matches);
        if (mapped.length > 0 && !selectedEntry) {
          setSelectedEntry(mapped[0]);
        }
      } else {
        const typeParam = selectedType === 'ALL' ? undefined : selectedType.toLowerCase();
        const res = await api.getRegistryComponents(1, 50, typeParam);
        setEntries(res.items || []);
        setTotalCatalogCount(res.total || 0);

        // Auto-seed registry index if database is currently empty
        if ((res.total === 0 || res.items.length === 0) && selectedType === 'ALL') {
          const indexRes = await api.indexWorkspaceRegistry('.');
          setTotalCatalogCount(indexRes.total_catalog_size);
          const reloaded = await api.getRegistryComponents(1, 50);
          setEntries(reloaded.items || []);
          if (reloaded.items?.length > 0) {
            setSelectedEntry(reloaded.items[0]);
          }
        } else if (res.items?.length > 0 && !selectedEntry) {
          setSelectedEntry(res.items[0]);
        }
      }
    } catch (err: any) {
      console.error('Failed to load components', err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedType]);

  useEffect(() => {
    loadComponents();
  }, [loadComponents]);

  const handleTriggerIndex = async () => {
    setIndexing(true);
    try {
      const res = await api.indexWorkspaceRegistry('.');
      success(`Indexed ${res.components_indexed} AST components from codebase`);
      loadComponents();
    } catch {
      error('Failed to index workspace registry');
    } finally {
      setIndexing(false);
    }
  };

  const functionCount = entries.filter((e) => e.component_type === 'function').length;
  const classCount = entries.filter((e) => e.component_type === 'class').length;
  const modelCount = entries.filter((e) => e.component_type === 'model').length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reuse intelligence & AST indexer"
        title="Component registry"
        description="Search indexed functions, classes, and models before an AI agent creates duplicate implementations."
        actions={
          <Button
            onClick={handleTriggerIndex}
            disabled={indexing}
            className="gap-2 shadow-sm"
          >
            <RefreshCw className={cn('h-4 w-4', indexing && 'animate-spin')} />
            {indexing ? 'Indexing AST…' : 'Scan & Index Codebase'}
          </Button>
        }
      />

      {/* Stats Bar directly from database count */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Indexed in DB</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {totalCatalogCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Functions</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {functionCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Classes / Models</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {classCount + modelCount}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Catalog Status</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-success">
            Live
          </div>
        </div>
      </div>

      {/* Main Registry Explorer */}
      <Panel>
        <div className="mb-4 flex flex-col sm:flex-row gap-3">
          <div className="flex h-10 flex-1 items-center gap-2.5 rounded-lg border bg-surface px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search components by function name, class signature, or keyword…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground text-foreground"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['ALL', 'FUNCTION', 'CLASS', 'MODEL', 'ENDPOINT', 'HOOK'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={cn(
                  'rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer border',
                  selectedType === t
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-muted-foreground border-border hover:bg-accent hover:text-foreground'
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Component List */}
        <ul className="-mx-5 divide-y divide-border border-t border-border">
          {entries.map((e) => {
            const isSelected = selectedEntry?.id === e.id;
            const tagTone =
              e.component_type === 'hook'
                ? 'ok'
                : e.component_type === 'class'
                ? 'warn'
                : e.component_type === 'function'
                ? 'info'
                : 'ok';

            return (
              <li key={e.id} className="transition-colors hover:bg-accent/30">
                <div
                  onClick={() => setSelectedEntry(isSelected ? null : e)}
                  className="flex cursor-pointer items-center gap-4 px-5 py-3.5"
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full',
                      tagTone === 'ok'
                        ? 'bg-success'
                        : tagTone === 'warn'
                        ? 'bg-warning'
                        : 'bg-info'
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground">{e.name}</div>
                    <div className="truncate font-mono text-xs text-muted-foreground">
                      {e.file_path}:{e.line_number} &middot; <span className="opacity-80">{e.module_path}</span>
                    </div>
                  </div>
                  <Chip tone={tagTone}>{e.component_type.toUpperCase()}</Chip>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 text-muted-foreground transition-transform',
                      isSelected && 'rotate-90'
                    )}
                  />
                </div>

                {/* Drilldown Spec Drawer */}
                {isSelected && (
                  <div className="bg-surface/50 border-t border-border px-6 py-4 animate-rise space-y-3">
                    <div className="font-mono text-xs text-muted-foreground">
                      <span className="text-foreground font-semibold">Signature:</span>{' '}
                      <code>{e.signature}</code>
                    </div>
                    {e.docstring && (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <div className="eyebrow mb-1">Docstring</div>
                        <p className="text-xs text-foreground font-mono leading-relaxed whitespace-pre-wrap">
                          {e.docstring}
                        </p>
                      </div>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const snippet = `Reuse existing ${e.component_type} '${e.name}' from ${e.file_path}:\n${e.signature}\nModule: ${e.module_path}`;
                          navigator.clipboard.writeText(snippet);
                          setCopiedId(e.id);
                          success('Component context copied to clipboard');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                      >
                        {copiedId === e.id ? <Check className="h-3.5 w-3.5 text-success mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                        {copiedId === e.id ? 'Copied!' : 'Copy Agent Context'}
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}

          {entries.length === 0 && (
            <li className="px-5 py-12 text-center text-sm text-muted-foreground font-mono">
              {loading ? 'Querying AST database…' : 'No components found matching current filter.'}
            </li>
          )}
        </ul>
      </Panel>
    </div>
  );
};
