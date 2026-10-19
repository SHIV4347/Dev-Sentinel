import React from 'react';
import { Severity } from '../../types/api';

export interface BadgeProps {
  severity?: Severity;
  variant?: 'critical' | 'high' | 'medium' | 'low' | 'info' | 'success' | 'neutral';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  severity,
  variant,
  children,
  className = '',
}) => {
  const chosen = (severity ? severity.toLowerCase() : variant || 'neutral') as string;

  const styles: Record<string, string> = {
    critical: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    high: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    low: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    info: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
    success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    neutral: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  const currentStyle = styles[chosen] || styles.neutral;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold tracking-wide border uppercase select-none ${currentStyle} ${className}`}
    >
      {children}
    </span>
  );
};
