import React, { useState, useEffect, useCallback } from 'react';
import { Search, Code2, RefreshCw, Tag, FileCode, CheckCircle2 } from 'lucide-react';
import { RegistryEntry } from '../types/api';
import { api } from '../lib/api/client';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';

export const RegistryPage: React.FC = () => {
  const [entries, setEntries] = useState<RegistryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [notification, setNotification] = useState<string | null>(null);

  const loadComponents = useCallback(async () => {
    setLoading(true);
    try {
      if (search.trim()) {
        const res = await api.searchRegistry(search.trim(), 50);
        setEntries(res.results.map((r) => r.entry));
        setTotalPages(1);
      } else {
        const typeParam = selectedType === 'ALL' ? undefined : selectedType;
        const res = await api.getRegistryComponents(page, 20, typeParam);
        setEntries(res.items);
        setTotalPages(res.total_pages);
      }
    } catch (err: any) {
      console.error('Failed to load components', err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedType, page]);

  useEffect(() => {
    loadComponents();
  }, [loadComponents]);

  const handleReindex = async () => {
    setIndexing(true);
    try {
      const res = await api.indexWorkspaceRegistry('.');
      setNotification(`Indexed ${res.components_indexed} components across workspace! Total catalog: ${res.total_catalog_size}`);
      setTimeout(() => setNotification(null), 4000);
      loadComponents();
    } catch (err: any) {
      setNotification(`Indexing error: ${err.message}`);
    } finally {
      setIndexing(false);
    }
  };

  const filteredEntries = entries.filter((e) => {
    if (selectedType !== 'ALL' && e.component_type !== selectedType) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Reusable Code Registry
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Authoritative catalog of public functions, classes, and models indexed via AST to prevent code duplication.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className={`w-4 h-4 ${indexing ? 'animate-spin' : ''}`} />}
            onClick={handleReindex}
            loading={indexing}
          >
            Re-Index Repository
          </Button>
        </div>
      </div>

      {notification && (
        <div className="p-4 bg-indigo-950/40 border border-indigo-700/60 rounded-xl text-indigo-200 text-sm flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-indigo-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Search & Type Filters */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search components or keywords (e.g., safe_path, date)..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'function', 'class', 'model', 'endpoint'] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setSelectedType(t);
                  setPage(1);
                }}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border uppercase transition-all ${
                  selectedType === t
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Components Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading catalog...</div>
      ) : filteredEntries.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl border border-slate-800">
          <Code2 className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-300">No Reusable Components Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search query or click "Re-Index Repository" to scan the workspace.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((item) => (
            <div
              key={item.id}
              className="glass-panel p-5 rounded-xl border border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-base font-bold text-white tracking-tight flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    {item.name}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {item.component_type}
                  </span>
                </div>

                <div className="text-xs text-slate-400 font-mono mb-3">
                  {item.module_path} &bull; Line {item.line_number}
                </div>

                <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800/80 font-mono text-xs text-indigo-200 overflow-x-auto mb-3">
                  {item.signature}
                </div>

                {item.docstring && (
                  <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                    {item.docstring}
                  </p>
                )}
              </div>

              {item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/60">
                  {item.tags.slice(0, 6).map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700/50"
                    >
                      <Tag className="w-2.5 h-2.5 text-slate-500" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && !search && (
        <div className="flex justify-between items-center p-4 glass-panel rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
