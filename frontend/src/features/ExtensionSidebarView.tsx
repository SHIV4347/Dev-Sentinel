import React, { useState, useEffect } from 'react';
import {
  Shield,
  RotateCw,
  Search,
  Copy,
  Check,
  Maximize2,
  AlertTriangle,
  Code2,
  FileCheck,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Globe,
} from 'lucide-react';
import { ComplianceReport, RegistryEntry, Violation } from '../types/api';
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

  // Accordion state toggles
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    violations: true,
    registry: true,
    docs: false,
    fleet: false,
  });

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const healthScore = report ? report.health_score.score : (loading ? '...' : '--');
  const grade = report ? report.health_score.grade : (loading ? '...' : '-');
  const criticalCount = report?.by_severity?.CRITICAL ?? 0;
  const totalViolations = report?.total_violations ?? 0;

  // Listen for messages from VS Code Extension Host
  useEffect(() => {
    const handleExtensionMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== 'devsentinel-extension') return;

      if (data.type === 'refreshScan') {
        onRefresh();
      } else if (data.type === 'searchRegistry') {
        handleSearchComponents(data.query);
      } else if (data.type === 'documentSaved') {
        // Auto-refresh scan on save
        onRefresh();
      }
    };

    window.addEventListener('message', handleExtensionMessage);
    return () => window.removeEventListener('message', handleExtensionMessage);
  }, [onRefresh]);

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
      // offline fallback
      setSearchResults([]);
    }
  };

  const handleCopyAgentPrompt = (entry: RegistryEntry) => {
    const promptText = `Please reuse existing utility '${entry.name}' from ${entry.module_path} rather than writing a new helper.`;
    navigator.clipboard.writeText(promptText);
    setCopiedId(entry.id);

    // Notify VS Code Host
    window.parent.postMessage(
      {
        source: 'devsentinel-webview',
        type: 'insertPrompt',
        payload: { text: promptText },
      },
      '*'
    );

    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenFileInEditor = (filePath: string, lineNumber?: number) => {
    window.parent.postMessage(
      {
        source: 'devsentinel-webview',
        type: 'openFile',
        payload: { filePath, lineNumber: lineNumber ?? 1 },
      },
      '*'
    );
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col text-slate-200 text-xs">
      {/* 1. Header Toolbar */}
      <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-600/40">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
              <span>DevSentinel</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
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
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
          <button
            onClick={onExpandToFull}
            title="Expand to Full Mission Control"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Compact Health Index Bar */}
      <div className="p-3.5 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-indigo-600/10 border-2 border-indigo-500 flex items-center justify-center font-extrabold text-sm text-indigo-300">
              {healthScore}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white">Health Rating</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px] border border-emerald-500/30">
                Grade {grade}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Guardrails Active (PreToolUse)</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="font-bold text-white font-mono">{totalViolations}</div>
          <div className="text-[10px] text-slate-400">Total Findings</div>
        </div>
      </div>

      {/* 3. Collapsible Sections */}
      <div className="divide-y divide-slate-800 overflow-y-auto max-h-[70vh]">
        {/* ACCORDION 1: ACTIVE FINDINGS */}
        <div>
          <button
            onClick={() => toggleAccordion('violations')}
            className="w-full px-3.5 py-2.5 flex items-center justify-between bg-slate-900/60 hover:bg-slate-800/40 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-semibold text-slate-200">Active Findings</span>
              {criticalCount > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold border border-red-500/30">
                  {criticalCount} Critical
                </span>
              ) : (
                <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                  Clean
                </span>
              )}
            </div>
            {openAccordions.violations ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {openAccordions.violations && (
            <div className="p-3 space-y-2 bg-slate-950/40">
              {report?.violations && report.violations.length > 0 ? (
                report.violations.slice(0, 4).map((v: Violation, i: number) => (
                  <div
                    key={i}
                    onClick={() => handleOpenFileInEditor(v.file_path, v.line_number ?? undefined)}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition-all space-y-1 group"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                          v.severity === 'CRITICAL'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : v.severity === 'HIGH'
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {v.severity}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono group-hover:text-indigo-400 flex items-center gap-1">
                        <span>Line {v.line_number ?? '1'}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <div className="font-semibold text-slate-200 line-clamp-1 group-hover:text-white transition-colors">
                      {v.message}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono truncate">
                      {v.file_path}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-slate-500 text-xs">
                  Zero critical issues detected.
                </div>
              )}
            </div>
          )}
        </div>

        {/* ACCORDION 2: REUSABLE CODE REGISTRY SEARCH */}
        <div>
          <button
            onClick={() => toggleAccordion('registry')}
            className="w-full px-3.5 py-2.5 flex items-center justify-between bg-slate-900/60 hover:bg-slate-800/40 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-semibold text-slate-200">AST Reusable Registry</span>
            </div>
            {openAccordions.registry ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {openAccordions.registry && (
            <div className="p-3 space-y-2.5 bg-slate-950/40">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={componentQuery}
                  onChange={(e) => handleSearchComponents(e.target.value)}
                  placeholder="Search existing repo utilities..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-300 font-mono text-[11px]">
                          {entry.name}()
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                          {entry.component_type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1">
                        {entry.docstring || entry.signature || 'Reusable module component.'}
                      </p>
                      <button
                        onClick={() => handleCopyAgentPrompt(entry)}
                        className="w-full py-1 rounded bg-slate-800 hover:bg-indigo-600 text-[10px] font-semibold text-slate-200 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Injected into Prompt!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy for Agent Prompt</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 text-center py-2">
                  Type a keyword to discover existing helpers and prevent AI code duplication.
                </p>
              )}
            </div>
          )}
        </div>

        {/* ACCORDION 3: LIVING DOCS CURRENCY */}
        <div>
          <button
            onClick={() => toggleAccordion('docs')}
            className="w-full px-3.5 py-2.5 flex items-center justify-between bg-slate-900/60 hover:bg-slate-800/40 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold text-slate-200">Living Documentation</span>
              <span className="px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 text-[10px] font-mono">
                100% Fresh
              </span>
            </div>
            {openAccordions.docs ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {openAccordions.docs && (
            <div className="p-3 text-[11px] text-slate-400 space-y-2 bg-slate-950/40">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span>Architecture Decisions:</span>
                <span className="text-emerald-400 font-mono font-semibold">ADR-001 - ADR-005</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span>Changelog Currency:</span>
                <span className="text-emerald-400 font-mono font-semibold">v0.6.0 Synchronized</span>
              </div>
            </div>
          )}
        </div>

        {/* ACCORDION 4: FLEET GOVERNANCE RULES */}
        <div>
          <button
            onClick={() => toggleAccordion('fleet')}
            className="w-full px-3.5 py-2.5 flex items-center justify-between bg-slate-900/60 hover:bg-slate-800/40 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-purple-400" />
              <span className="font-semibold text-slate-200">Fleet Rule Provisioning</span>
            </div>
            {openAccordions.fleet ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {openAccordions.fleet && (
            <div className="p-3 text-[11px] text-slate-400 space-y-2 bg-slate-950/40">
              <div className="text-[10px] text-slate-500">
                Supported AI agent rule definitions present in workspace:
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  ✓ AGENTS.md
                </div>
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  ✓ .cursorrules
                </div>
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  ✓ CLAUDE.md
                </div>
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  ✓ CI/CD Gate
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
