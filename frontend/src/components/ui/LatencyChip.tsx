import React from 'react';
import { Clock } from 'lucide-react';

interface LatencyChipProps {
  latencyMs?: number | null;
  className?: string;
}

export const LatencyChip: React.FC<LatencyChipProps> = ({ latencyMs, className = '' }) => {
  if (latencyMs === undefined || latencyMs === null || isNaN(latencyMs)) {
    return null;
  }

  const isFast = latencyMs < 10;

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded-full border tabular-nums select-none ${className}`}
      style={{
        backgroundColor: isFast ? 'var(--severity-pass-subtle)' : 'var(--bg-card)',
        borderColor: isFast ? 'rgba(16, 185, 129, 0.25)' : 'var(--border-subtle)',
        color: isFast ? 'var(--severity-pass)' : 'var(--text-secondary)',
      }}
      title={`PreToolUse Evaluation Latency: ${latencyMs}ms`}
    >
      <Clock className="w-3 h-3 shrink-0 opacity-80" />
      <span>{latencyMs.toFixed(1)}ms</span>
    </span>
  );
};

