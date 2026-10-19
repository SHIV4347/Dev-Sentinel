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

  const languages = analysis?.languages ? Object.entries(analysis.languages) : [];
  const totalLangFiles = languages.reduce((acc, [, count]) => acc + count, 0);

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Workspace Topology Analyzer
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Detects languages, package manifests, and frameworks across monitored project repositories.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={workspacePath}
            onChange={(e) => setWorkspacePath(e.target.value)}
            placeholder="Target path (default: .)"
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48"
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
            <p className="text-sm text-slate-500 py-6 text-center">No source files detected.</p>
          ) : (
            <div className="space-y-4">
              {/* Proportional multi-segment progress bar */}
              <div className="h-3 w-full rounded-full bg-slate-900 overflow-hidden flex">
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
                      className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: getLangColor(lang) }}
                        />
                        <span className="text-sm font-medium text-slate-200">{lang}</span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">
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
              <p className="text-xs text-slate-500">None detected from manifests.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analysis.frameworks.map((fw) => (
                  <span
                    key={fw}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-950/40 border border-indigo-700/50 text-indigo-300 text-xs font-semibold"
                  >
                    <Layers className="w-3 h-3" />
                    {fw}
                  </span>
                ))}
              </div>
            )}
          </Card>

          <Card title="Dependency Manifests">
            {(!analysis?.manifests || analysis.manifests.length === 0) ? (
              <p className="text-xs text-slate-500">No package manifests found.</p>
            ) : (
              <div className="space-y-2">
                {analysis.manifests.map((m) => (
                  <div
                    key={m}
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 font-mono text-xs text-slate-300"
                  >
                    <Package className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                    <span className="truncate">{m}</span>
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
