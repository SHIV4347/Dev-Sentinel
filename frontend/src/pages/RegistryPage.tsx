import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  Code2,
  RefreshCw,
  Tag,
  Copy,
  Check,
  ChevronRight,
  BookOpen,
  Boxes,
} from 'lucide-react';
import { RegistryEntry } from '../types/api';
import { api } from '../lib/api/client';
import { CodeBlock } from '../components/ui/CodeBlock';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';

export const RegistryPage: React.FC = () => {
  const { error, success, info } = useToast();
  const [entries, setEntries] = useState<RegistryEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<RegistryEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCatalogCount, setTotalCatalogCount] = useState<number>(0);
  const [copiedContext, setCopiedContext] = useState(false);

  const loadComponents = useCallback(async () => {
    setLoading(true);
    try {
      if (search.trim()) {
        const res = await api.searchRegistry(search.trim(), 50);
        const mapped = res.results.map((r) => r.entry);
        setEntries(mapped);
        setTotalPages(1);
        setTotalCatalogCount(res.total_matches);
        if (mapped.length > 0 && !selectedEntry) {
          setSelectedEntry(mapped[0]);
        }
      } else {
        const typeParam = selectedType === 'ALL' ? undefined : selectedType;
        const res = await api.getRegistryComponents(page, 20, typeParam);
        setEntries(res.items);
        setTotalPages(res.total_pages);
        setTotalCatalogCount(res.total);
        if (res.items.length > 0 && !selectedEntry) {
          setSelectedEntry(res.items[0]);
        }
      }
    } catch (err: unknown) {
      console.error('Failed to load components', err);
      error('Failed to load component registry');
    } finally {
      setLoading(false);
    }
  }, [search, selectedType, page, error, selectedEntry]);

  useEffect(() => {
    loadComponents();
  }, [loadComponents]);

  const handleReindex = async () => {
    setIndexing(true);
    try {
      const res = await api.indexWorkspaceRegistry('.');
      success(
        'Workspace Indexed',
        `Indexed ${res.components_indexed} components across workspace. Total catalog: ${res.total_catalog_size}`
      );
      loadComponents();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Reindexing failed';
      error('Reindexing Error', msg);
    } finally {
      setIndexing(false);
    }
  };

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (selectedType !== 'ALL' && e.component_type.toLowerCase() !== selectedType.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [entries, selectedType]);

  const handleCopyPromptContext = () => {
    if (!selectedEntry) return;
    const prompt = `Please reuse the existing shared component '${selectedEntry.name}' from '${selectedEntry.module_path}' instead of reimplementing it:\n\nSignature:\n${selectedEntry.signature}\n\nDocstring:\n${selectedEntry.docstring || 'No docstring provided'}`;
    navigator.clipboard.writeText(prompt);
    setCopiedContext(true);
    info('Prompt Copied', `Copied prompt context for '${selectedEntry.name}'`);
    setTimeout(() => setCopiedContext(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* 1. Header Bar */}
      <div
        className="p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                AST Component Registry
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 font-bold uppercase tabular-nums">
                {totalCatalogCount} Components
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Deterministic AST catalog of public functions, classes, and models injected into agent prompts to eliminate code duplication.
            </p>
          </div>
        </div>

        <button
          onClick={handleReindex}
          disabled={indexing}
          className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] font-mono text-xs font-bold tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center gap-2 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${indexing ? 'animate-spin text-indigo-400' : ''}`} />
          {indexing ? 'Indexing AST...' : 'Re-Index Workspace'}
        </button>
      </div>

      {/* 2. Search & Filter Bar */}
      <div
        className="p-3 rounded-xl border flex flex-col sm:flex-row gap-3 items-center justify-between"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search symbols, paths, or signatures..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)] placeholder-[var(--text-muted)] font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {(['ALL', 'function', 'class', 'model', 'endpoint'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setSelectedType(t);
                setPage(1);
              }}
              className={`text-[11px] font-mono px-2.5 py-1 rounded-md border uppercase transition-colors cursor-pointer ${
                selectedType === t
                  ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white font-bold'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Master-Detail Two Column View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[520px]">
        {/* LEFT COLUMN: Catalog List (5 Cols) */}
        <div
          className="lg:col-span-5 rounded-xl border flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="p-3 border-b border-[var(--border-subtle)] flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
            <span>Symbol Catalog ({filteredEntries.length})</span>
            {search && <span className="text-[10px] text-indigo-400">Search Filter Active</span>}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)] max-h-[600px]">
            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-[var(--text-muted)]">
                Scanning AST catalog...
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="p-8 text-center">
                <EmptyState
                  title="No Components Found"
                  description="Try adjusting your query or click Re-Index to analyze workspace files."
                />
              </div>
            ) : (
              filteredEntries.map((item) => {
                const isSelected = selectedEntry?.id === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedEntry(item)}
                    className={`w-full p-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[var(--brand-subtle)] border-l-2 border-l-[var(--brand-primary)]'
                        : 'hover:bg-[var(--bg-card-hover)]'
                    }`}
                  >
                    <div className="truncate space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--text-primary)] truncate">
                          {item.name}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded border uppercase border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                          {item.component_type}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                        {item.module_path}
                      </div>
                    </div>

                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'text-[var(--brand-primary)] translate-x-0.5' : 'text-[var(--text-muted)]'}`} />
                  </button>
                );
              })
            )}
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && !search && (
            <div className="p-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-xs bg-[var(--bg-card)]">
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Detail Inspector Panel (7 Cols) */}
        <div
          className="lg:col-span-7 rounded-xl border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {selectedEntry ? (
            <div className="space-y-5">
              {/* Top metadata */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-mono text-base font-bold text-[var(--text-primary)]">
                      {selectedEntry.name}
                    </h2>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 font-bold uppercase">
                      {selectedEntry.component_type}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-2">
                    <span>{selectedEntry.module_path}</span>
                    <span>&bull;</span>
                    <span className="tabular-nums">Line {selectedEntry.line_number}</span>
                  </div>
                </div>

                <button
                  onClick={handleCopyPromptContext}
                  className="px-3 py-1.5 rounded-lg bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-white font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-[0.98]"
                >
                  {copiedContext ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedContext ? 'Copied Prompt' : 'Copy as Prompt Context'}
                </button>
              </div>

              {/* AST Signature */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  AST Signature
                </div>
                <CodeBlock
                  code={selectedEntry.signature}
                  language="python"
                />
              </div>

              {/* Docstring */}
              {selectedEntry.docstring && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Documentation</span>
                  </div>
                  <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap font-sans">
                    {selectedEntry.docstring}
                  </div>
                </div>
              )}

              {/* Import statement helper */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  Canonical Import
                </div>
                <div className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono text-xs text-indigo-300 select-all">
                  from {selectedEntry.module_path.replace(/\//g, '.').replace(/\.py$/, '')} import {selectedEntry.name}
                </div>
              </div>

              {/* Tags */}
              {selectedEntry.tags && selectedEntry.tags.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                    Indexed Semantic Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEntry.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--text-secondary)] bg-[var(--bg-card)] px-2 py-0.5 rounded border border-[var(--border-subtle)]"
                      >
                        <Tag className="w-2.5 h-2.5 text-indigo-400" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-[var(--text-muted)]">
              <Code2 className="w-10 h-10 mb-2 opacity-50" />
              <p className="font-bold text-xs text-[var(--text-primary)]">Select a Component</p>
              <p className="text-[11px] mt-1">Choose an AST component on the left to inspect its signature, path, and prompt injection snippet.</p>
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
            <span>Indexed via Python AST parser</span>
            <span>Zero mock data</span>
          </div>
        </div>
      </div>
    </div>
  );
};
