import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Layers } from 'lucide-react';
import { WorkspaceAnalysis } from '../types/api';
import { api } from '../lib/api/client';
import { Button, PageHeader, Panel } from '../components/sentinel/ui';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';

export const AnalyzerPage: React.FC = () => {
  const { success, error } = useToast();
  const [analysis, setAnalysis] = useState<WorkspaceAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = useCallback(async (path: string = '.') => {
    setLoading(true);
    try {
      const data = await api.analyzeWorkspace(path);
      setAnalysis(data);
      success('Workspace AST analysis completed');
    } catch {
      error('Failed to analyze workspace layout');
    } finally {
      setLoading(false);
    }
  }, [success, error]);

  useEffect(() => {
    runAnalysis('.');
  }, [runAnalysis]);

  const totalFiles = analysis?.total_files ?? 0;
  const languages = analysis?.languages ? Object.entries(analysis.languages) : [];
  const frameworks = analysis?.frameworks || [];
  const manifests = analysis?.manifests || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Repository intelligence & layout"
        title="Project analyzer"
        description="Understand workspace structure, detected frameworks, file distribution, and manifest files."
        actions={
          <Button
            onClick={() => runAnalysis('.')}
            disabled={loading}
            className="gap-2 shadow-sm"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
            Analyze workspace
          </Button>
        }
      />

      {/* Real Stats Bar from backend WorkspaceAnalysis */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Scanned Files</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {totalFiles}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Languages</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {languages.length}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Frameworks</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {frameworks.length}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Manifests</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-primary">
            {manifests.length}
          </div>
        </div>
      </div>

      {/* Detected Frameworks */}
      <Panel title="Detected Frameworks & Runtimes" subtitle="Identified from project dependency manifests">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 pt-1">
          {frameworks.map((fw: any, idx: number) => {
            const name = typeof fw === 'string' ? fw : fw.name || 'Framework';
            const lang = typeof fw === 'object' ? fw.language : '';
            const manifest = typeof fw === 'object' ? fw.manifest_file : '';

            return (
              <div key={idx} className="rounded-xl border border-border bg-surface p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Layers className="h-4 w-4 text-primary" /> {name}
                  </span>
                  {lang && <span className="font-mono text-[0.7rem] px-2 py-0.5 rounded bg-card border">{lang}</span>}
                </div>
                {manifest && (
                  <div className="mt-3 font-mono text-xs text-muted-foreground truncate">
                    Manifest: {manifest}
                  </div>
                )}
              </div>
            );
          })}

          {frameworks.length === 0 && (
            <div className="col-span-3 py-6 text-center text-xs font-mono text-muted-foreground">
              {loading ? 'Analyzing dependency files…' : 'No third-party frameworks detected.'}
            </div>
          )}
        </div>
      </Panel>

      {/* Language Breakdown */}
      <Panel title="Language File Distribution" subtitle="File count categorized by extension across project">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1">
          {languages.map(([lang, count]) => (
            <div key={lang} className="rounded-xl border border-border bg-surface p-3.5 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">{lang}</span>
              <span className="font-mono text-xs text-muted-foreground">{count} files</span>
            </div>
          ))}

          {languages.length === 0 && (
            <div className="col-span-4 py-6 text-center text-xs font-mono text-muted-foreground">
              {loading ? 'Counting source files…' : 'No language files indexed.'}
            </div>
          )}
        </div>
      </Panel>

      {/* Manifests and Project Files */}
      <Panel title="Project Manifest Files" subtitle="Package and dependency definition files discovered in workspace">
        <ul className="-mx-5 divide-y divide-border">
          {manifests.map((man: string, idx: number) => (
            <li key={idx} className="flex items-center justify-between px-5 py-3 text-xs font-mono">
              <span className="text-foreground">{man}</span>
              <span className="text-muted-foreground">Detected</span>
            </li>
          ))}

          {manifests.length === 0 && (
            <li className="px-5 py-6 text-center text-xs font-mono text-muted-foreground">
              No manifest files discovered.
            </li>
          )}
        </ul>
      </Panel>
    </div>
  );
};
