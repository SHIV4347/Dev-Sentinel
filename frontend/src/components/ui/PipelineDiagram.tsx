import React from 'react';
import { Bot, Shield, Cpu, CheckCircle2, ArrowRight } from 'lucide-react';

export const PipelineDiagram: React.FC<{ className?: string }> = ({ className = '' }) => {
  const steps = [
    {
      num: '1',
      title: 'Agent Intent',
      subtitle: 'LLM emits write_to_file',
      icon: Bot,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20',
    },
    {
      num: '2',
      title: 'PreToolUse Hook',
      subtitle: 'Intercepts memory buffer',
      icon: Shield,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
    },
    {
      num: '3',
      title: 'Guardrail Engine',
      subtitle: 'AST, secrets, doc drift (<5ms)',
      icon: Cpu,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 border-cyan-500/20',
    },
    {
      num: '4',
      title: 'Verdict Gate',
      subtitle: 'Allow / Block / Rewrite',
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
  ];

  return (
    <div
      className={`p-6 rounded-2xl border ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="text-center space-y-1 mb-6">
        <h4 className="text-sm font-bold text-[var(--text-primary)]">
          Deterministic Tool-Use Interception Pipeline
        </h4>
        <p className="text-xs text-[var(--text-secondary)]">
          Operates synchronously at the agent runtime boundary in sub-5ms latency.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 relative">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="p-4 rounded-xl border flex flex-col items-center text-center space-y-2 relative"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-xs ${step.bg} ${step.color}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-1">
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">#{step.num}</span>
                  <span>{step.title}</span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] leading-tight">
                  {step.subtitle}
                </div>
              </div>

              {idx < steps.length - 1 && (
                <div className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-[var(--text-muted)]">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
