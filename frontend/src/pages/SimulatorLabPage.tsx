import React from 'react';
import { Zap, Info } from 'lucide-react';
import { AntigravitySimulator } from '../features/AntigravitySimulator';
import { AuditFeed } from '../features/AuditFeed';

interface SimulatorLabPageProps {
  onRefresh?: () => void;
}

export const SimulatorLabPage: React.FC<SimulatorLabPageProps> = ({ onRefresh }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Antigravity Simulator Lab
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  PreToolUse & PostToolUse
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Live interactive environment to test agent tool call interceptions, credential leaks, and living documentation gates.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Hook Interceptor Engine: Active</span>
        </div>
      </div>

      {/* Info Notice */}
      <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 text-xs text-slate-700 flex items-start gap-3">
        <Info className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-bold text-indigo-950">How this simulation works:</p>
          <p className="text-slate-600 leading-relaxed">
            When an AI agent (such as Antigravity) plans to invoke a file writing tool (<code className="font-mono text-indigo-700 bg-white px-1 py-0.5 rounded border border-indigo-200">write_to_file</code> or <code className="font-mono text-indigo-700 bg-white px-1 py-0.5 rounded border border-indigo-200">replace_file_content</code>),
            DevSentinel intercepts the payload before it touches the filesystem. If a hardcoded secret or architectural violation is found, the gate denies the tool execution and injects remediation guidance directly back into the agent context.
          </p>
        </div>
      </div>

      {/* The Core Simulator Sandbox */}
      <AntigravitySimulator onActionComplete={onRefresh} />

      {/* Live Intercept Telemetry Feed */}
      <div className="pt-2">
        <AuditFeed />
      </div>
    </div>
  );
};
