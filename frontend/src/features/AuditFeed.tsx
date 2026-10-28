import React, { useState, useEffect } from 'react';
import {
  Activity,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Clock,
  FileCode,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { AuditEntry, Violation } from '../types/api';

export const AuditFeed: React.FC = () => {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const fetchLog = async () => {
    setLoading(true);
    try {
      const res = await api.getAuditLog(25);
      setEntries(res.entries);
    } catch (err) {
      console.error('Failed to load audit feed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLog();
    const interval = setInterval(fetchLog, 12000);
    return () => clearInterval(interval);
  }, []);

  const formatTimestamp = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return iso;
    }
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-200/90 p-6 space-y-4">
      {/* Feed Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-600">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Live Governance Telemetry Stream
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active • .agents/security_gate_audit.log
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Chronological log of real Antigravity tool and model hook lifecycle events.
            </p>
          </div>
        </div>

        <button
          onClick={fetchLog}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-2xs hover:bg-slate-50 transition-all"
          title="Refresh Feed"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Feed List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {entries.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs font-mono">
            No audit events captured yet. Run a hook or simulator action to generate events.
          </div>
        ) : (
          entries.map((entry, idx) => {
            const isDenied = entry.decision === 'deny';
            const isExpanded = expandedIndex === idx;

            return (
              <div
                key={`${entry.timestamp}-${idx}`}
                className={`rounded-xl border transition-all text-xs font-mono shadow-2xs ${
                  isDenied
                    ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
                    : 'bg-slate-50 border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div
                  className="p-3.5 flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                >
                  <div className="flex items-center gap-3">
                    {isDenied ? (
                      <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700 border border-rose-200">
                        <ShieldAlert className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 border border-emerald-200">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-[10px] tracking-wider uppercase ${
                            isDenied
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          }`}
                        >
                          {entry.decision.toUpperCase()}
                        </span>
                        <span className="text-slate-800 font-bold flex items-center gap-1">
                          <FileCode className="w-3.5 h-3.5 text-slate-500" />
                          {entry.target_file || '<stdin buffer>'}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold">
                          {entry.event_type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatTimestamp(entry.timestamp)}
                    </span>
                    {entry.violations_count > 0 && (
                      <span className="text-rose-600 font-bold">
                        {entry.violations_count} finding(s)
                      </span>
                    )}
                    {entry.violations && entry.violations.length > 0 && (
                      isExpanded ? <ChevronUp className="w-4 h-4 text-slate-600" /> : <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && entry.violations && entry.violations.length > 0 && (
                  <div className="px-4 pb-3 pt-2 border-t border-slate-200 space-y-2 bg-white/70">
                    <p className="text-[11px] text-slate-600 font-sans font-semibold">
                      Intercepted Violation Details:
                    </p>
                    {entry.violations.map((v: Violation, vIdx: number) => (
                      <div
                        key={vIdx}
                        className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5 text-[11px]"
                      >
                        <div className="flex items-center justify-between text-rose-800 font-bold">
                          <span>[{v.rule_id} - {v.severity}] {v.message}</span>
                          {v.line_number && <span className="text-slate-500 font-normal">Line: {v.line_number}</span>}
                        </div>
                        {v.snippet && (
                          <div className="p-2 rounded-lg bg-slate-900 text-slate-100 overflow-x-auto text-[10px]">
                            {v.snippet}
                          </div>
                        )}
                        {v.recommendation && (
                          <p className="text-slate-600 font-sans text-[11px] leading-relaxed">
                            💡 <span className="text-slate-800 font-medium">{v.recommendation}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
