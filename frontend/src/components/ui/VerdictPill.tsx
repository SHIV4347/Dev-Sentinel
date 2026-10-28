import React from 'react';
import { XCircle, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

export type GateVerdict = 'blocked' | 'allowed' | 'rewritten' | 'deny' | 'allow' | string;

interface VerdictPillProps {
  verdict: GateVerdict;
  exitCode?: number;
  className?: string;
}

export const VerdictPill: React.FC<VerdictPillProps> = ({
  verdict,
  exitCode,
  className = '',
}) => {
  const norm = verdict.toLowerCase();

  const isBlocked = norm === 'blocked' || norm === 'deny';
  const isAllowed = norm === 'allowed' || norm === 'allow';
  const isRewritten = norm === 'rewritten';

  if (isBlocked) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-bold border select-none ${className}`}
        style={{
          backgroundColor: 'var(--severity-critical-subtle)',
          color: 'var(--severity-critical)',
          borderColor: 'rgba(239, 68, 68, 0.3)',
        }}
      >
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>BLOCKED</span>
        {exitCode !== undefined && (
          <span className="text-[9px] px-1 rounded bg-red-500/20 text-red-300">
            Exit {exitCode}
          </span>
        )}
      </span>
    );
  }

  if (isAllowed) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-bold border select-none ${className}`}
        style={{
          backgroundColor: 'var(--severity-pass-subtle)',
          color: 'var(--severity-pass)',
          borderColor: 'rgba(16, 185, 129, 0.3)',
        }}
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>ALLOWED</span>
        {exitCode !== undefined && (
          <span className="text-[9px] px-1 rounded bg-emerald-500/20 text-emerald-300">
            Exit {exitCode}
          </span>
        )}
      </span>
    );
  }

  if (isRewritten) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-bold border select-none ${className}`}
        style={{
          backgroundColor: 'var(--brand-subtle)',
          color: 'var(--brand-primary)',
          borderColor: 'rgba(99, 102, 241, 0.3)',
        }}
      >
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span>REWRITTEN</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-xs border ${className}`}
    >
      <AlertCircle className="w-3 h-3" />
      <span>{verdict}</span>
    </span>
  );
};

