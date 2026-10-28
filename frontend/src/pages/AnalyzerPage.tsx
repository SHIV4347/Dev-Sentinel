import React, { useState, useEffect } from 'react';
import { Layers, Package, Search } from 'lucide-react';
import { WorkspaceAnalysis } from '../types/api';
import { api } from '../lib/api/client';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';

export const AnalyzerPage: React.FC = () => {
  const [analysis, setAnalysis] = useState<WorkspaceAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [workspacePath, setWorkspacePath] = useState('.');

  const runAnalysis = async (path: string = '.') => {
    setLoading(true);
    try {
      const data = await api.analyzeWorkspace(path);
      setAnalysis(data);
    } catch (err: any) {
      console.error('Failed to analyze workspace', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis('.');
  }, []);

  const languages: [string, number][] = analysis?.languages ? Object.entries(analysis.languages) : [];
  const totalLangFiles = languages.reduce((acc: number, [, count]) => acc + Number(count), 0);

  const getLangColor = (lang: string) => {
    const map: Record<string, string> = {
      Python: '#3b82f6',
      TypeScript: '#3178c6',
      JavaScript: '#f59e0b',
      HTML: '#ea580c',
      CSS: '#06b6d4',
      JSON: '#10b981',
      Markdown: '#8b5cf6',
      YAML: '#ec4899',
    };
    return map[lang] || '#64748b';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            Workspace Topology Analyzer
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Detects languages, package manifests, and frameworks across monitored project repositories.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={workspacePath}
            onChange={(e) => setWorkspacePath(e.target.value)}
            placeholder="Target path (default: .)"
            className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white w-48 shadow-2xs"
          />
          <Button
            variant="primary"
            size="sm"
            onClick={() => runAnalysis(workspacePath)}
            loading={loading}
            icon={<Search className="w-3.5 h-3.5" />}
          >
            Analyze
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Language Breakdown */}
        <Card
          title="Programming Languages"
          subtitle={`${languages.length} distinct languages detected`}
          className="lg:col-span-2"
        >
          {languages.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center font-medium">No source files detected.</p>
          ) : (
            <div className="space-y-4">
              {/* Proportional multi-segment progress bar */}
              <div className="h-3 w-full rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex shadow-inner">
                {languages.map(([lang, count]) => {
                  const pct = totalLangFiles > 0 ? (count / totalLangFiles) * 100 : 0;
                  return (
                    <div
                      key={lang}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: getLangColor(lang),
                      }}
                      title={`${lang}: ${count} files (${pct.toFixed(1)}%)`}
                    />
                  );
                })}
              </div>

              {/* Languages List */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {languages.map(([lang, count]) => {
                  const pct = totalLangFiles > 0 ? ((count / totalLangFiles) * 100).toFixed(1) : '0';
                  return (
                    <div
                      key={lang}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between shadow-2xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: getLangColor(lang) }}
                        />
                        <span className="text-sm font-bold text-slate-800">{lang}</span>
                      </div>
                      <span className="text-xs text-slate-500 font-mono font-medium">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        {/* Frameworks & Manifests */}
        <div className="space-y-6">
          <Card title="Detected Frameworks">
            {(!analysis?.frameworks || analysis.frameworks.length === 0) ? (
              <p className="text-xs text-slate-500 font-medium">None detected from manifests.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analysis.frameworks.map((fw: string) => (
                  <span
                    key={fw}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold shadow-2xs"
                  >
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    {fw}
                  </span>
                ))}
              </div>
            )}
          </Card>

          <Card title="Dependency Manifests">
            {(!analysis?.manifests || analysis.manifests.length === 0) ? (
              <p className="text-xs text-slate-500 font-medium">No package manifests found.</p>
            ) : (
              <div className="space-y-2">
                {analysis.manifests.map((m: string) => (
                  <div
                    key={m}
                    className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 shadow-2xs"
                  >
                    <Package className="w-4 h-4 text-sky-600 shrink-0" />
                    <span className="truncate font-semibold">{m}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
