import React, { useState } from 'react';
import {
  Shield,
  Zap,
  RotateCw,
  Search,
  Copy,
  Check,
  Maximize2,
  AlertTriangle,
  CheckCircle2,
  Code2,
} from 'lucide-react';
import { ComplianceReport, RegistryEntry } from '../types/api';
import { api } from '../lib/api/client';

interface ExtensionSidebarViewProps {
  report: ComplianceReport | null;
  loading: boolean;
  onRefresh: () => void;
  onExpandToFull: () => void;
}

export const ExtensionSidebarView: React.FC<ExtensionSidebarViewProps> = ({
  report,
  loading,
  onRefresh,
  onExpandToFull,
}) => {
  const [componentQuery, setComponentQuery] = useState('');
  const [searchResults, setSearchResults] = useState<RegistryEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const healthScore = report?.health_score?.score ?? 94;
  const grade = report?.health_score?.grade ?? 'A+';
  const criticalCount = report?.by_severity?.CRITICAL ?? 0;
  const totalViolations = report?.total_violations ?? 0;

  const handleSearchComponents = async (q: string) => {
    setComponentQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await api.searchRegistry(q, 5);
      setSearchResults(res.results.map((r) => r.entry));
    } catch {
      // fallback
    }
  };

  const handleCopyAgentPrompt = (entry: RegistryEntry) => {
    const promptText = `Please reuse existing utility '${entry.name}' from ${entry.module_path} rather than writing a new helper.`;
    navigator.clipboard.writeText(promptText);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-md mx-auto w-full bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden flex flex-col text-slate-800">
      {/* Extension Header */}
      <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-indigo-600 text-white">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs tracking-tight">DevSentinel</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-indigo-500/30 text-indigo-300">
                IDE Dock
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onRefresh}
            disabled={loading}
            title="Scan Workspace"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
          <button
            onClick={onExpandToFull}
            title="Expand to Full Platform View"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-140px)]">
        {/* Compact Health Banner */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-slate-50 to-indigo-50/40 border border-slate-200/80 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              HEALTH INDEX
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">{healthScore}</span>
              <span className="text-xs text-slate-500 font-medium">/100</span>
              <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Grade {grade}
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              GATE STATUS
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-800">
                {criticalCount === 0 ? 'ARMED & SAFE' : `${criticalCount} BLOCKED`}
              </span>
            </div>
          </div>
        </div>

        {/* Real-Time Hook Interceptor Pill */}
        <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-600" />
              PreToolUse Hook Gate
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Active
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">
            Watching <code className="font-mono text-indigo-600 bg-indigo-50 px-1 py-0.2 rounded">write_to_file</code> & <code className="font-mono text-indigo-600 bg-indigo-50 px-1 py-0.2 rounded">replace_file_content</code>.
          </p>
        </div>

        {/* Quick Component Search for Agent Prompts */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-cyan-600" />
              Find Shared Component for Agent:
            </label>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={componentQuery}
              onChange={(e) => handleSearchComponents(e.target.value)}
              placeholder="Search functions, models (e.g. format, auth)..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Search result pills */}
          {searchResults.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {searchResults.map((entry) => (
                <div
                  key={entry.id}
                  className="p-2 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-indigo-50/40 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="truncate">
                    <span className="font-bold text-slate-900">{entry.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono ml-1.5 truncate block">
                      {entry.module_path}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyAgentPrompt(entry)}
                    className="shrink-0 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-semibold text-slate-700 hover:text-indigo-600 hover:border-indigo-300 flex items-center gap-1 shadow-2xs"
                    title="Copy reuse prompt for agent chat"
                  >
                    {copiedId === entry.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-400" />
                        <span>Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Violations Summary Pill */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              Repository Flaws ({totalViolations})
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              Crit: {criticalCount} | High: {report?.by_severity?.HIGH ?? 0}
            </span>
          </div>

          {report?.violations && report.violations.length > 0 ? (
            <div className="space-y-1">
              {report.violations.slice(0, 3).map((v, i) => (
                <div
                  key={i}
                  className="text-[11px] p-1.5 rounded-lg bg-white border border-slate-200 flex items-start gap-1.5"
                >
                  <span
                    className={`shrink-0 w-1.5 h-1.5 rounded-full mt-1.5 ${
                      v.severity === 'CRITICAL' ? 'bg-rose-500' : 'bg-amber-500'
                    }`}
                  />
                  <div className="truncate">
                    <span className="font-medium text-slate-800">{v.message}</span>
                    <span className="text-[10px] text-slate-400 font-mono block truncate">
                      {v.file_path}:{v.line_number || 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Clean: 0 open violations.
            </p>
          )}
        </div>

        {/* Quick Launch Full View Action */}
        <button
          onClick={onExpandToFull}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
        >
          Open Full Mission Control
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
