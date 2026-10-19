import React from 'react';

export interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: 'positive' | 'negative' | 'neutral';
  color?: 'default' | 'danger' | 'warning' | 'success' | 'indigo';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  color = 'default',
}) => {
  const colorStyles = {
    default: 'text-slate-100',
    danger: 'text-rose-400',
    warning: 'text-amber-400',
    success: 'text-emerald-400',
    indigo: 'text-indigo-400',
  }[color];

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        {icon && <div className="text-slate-400 p-2 rounded-lg bg-slate-800/40">{icon}</div>}
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-extrabold tracking-tight ${colorStyles}`}>
          {value}
        </span>
      </div>
      {subtext && <p className="text-xs text-slate-500 mt-1 font-medium">{subtext}</p>}
    </div>
  );
};
