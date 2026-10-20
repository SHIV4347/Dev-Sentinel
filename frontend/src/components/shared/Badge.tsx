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
    critical: 'bg-rose-50 text-rose-700 border-rose-200 shadow-2xs',
    high: 'bg-orange-50 text-orange-700 border-orange-200 shadow-2xs',
    medium: 'bg-amber-50 text-amber-800 border-amber-200 shadow-2xs',
    low: 'bg-cyan-50 text-cyan-800 border-cyan-200 shadow-2xs',
    info: 'bg-slate-100 text-slate-700 border-slate-200 shadow-2xs',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200 shadow-2xs',
  };

  const currentStyle = styles[chosen] || styles.neutral;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold tracking-wider border uppercase select-none ${currentStyle} ${className}`}
    >
      {children}
    </span>
  );
};
