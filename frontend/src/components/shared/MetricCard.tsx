import React from 'react';

export interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: 'positive' | 'negative' | 'neutral';
  color?: 'default' | 'danger' | 'warning' | 'success' | 'indigo' | 'cyan';
  badge?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  color = 'default',
  badge,
}) => {
  const styles = {
    default: {
      text: 'text-slate-900',
      accent: 'from-slate-400/40 to-transparent',
      glow: 'hover:border-slate-300',
      iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    danger: {
      text: 'text-rose-600',
      accent: 'from-rose-500/50 to-transparent',
      glow: 'hover:border-rose-300 hover:shadow-sm',
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200',
    },
    warning: {
      text: 'text-amber-600',
      accent: 'from-amber-500/50 to-transparent',
      glow: 'hover:border-amber-300 hover:shadow-sm',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
    },
    success: {
      text: 'text-emerald-600',
      accent: 'from-emerald-500/50 to-transparent',
      glow: 'hover:border-emerald-300 hover:shadow-sm',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    indigo: {
      text: 'text-indigo-600',
      accent: 'from-indigo-500/50 to-transparent',
      glow: 'hover:border-indigo-300 hover:shadow-sm',
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    },
    cyan: {
      text: 'text-sky-600',
      accent: 'from-sky-500/50 to-transparent',
      glow: 'hover:border-sky-300 hover:shadow-sm',
      iconBg: 'bg-sky-50 text-sky-600 border-sky-200',
    },
  }[color];

  return (
    <div
      className={`group relative glass-panel rounded-2xl p-5 border border-slate-200/90 transition-all duration-300 glass-card-hover ${styles.glow} overflow-hidden`}
    >
      {/* Top ambient color flare */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${styles.accent}`} />

      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {badge && (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600">
              {badge}
            </span>
          )}
          {icon && (
            <div className={`p-2 rounded-xl border ${styles.iconBg} shadow-2xs`}>
              {icon}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-baseline gap-2 mt-1">
        <span className={`font-mono text-3xl font-extrabold tracking-tight ${styles.text}`}>
          {value}
        </span>
      </div>

      {subtext && <p className="text-xs text-slate-500 mt-2 font-medium">{subtext}</p>}
    </div>
  );
};
