import React from 'react';
import { HealthScore } from '../../types/api';

export interface HealthScoreDialProps {
  scoreData?: HealthScore;
  size?: number;
}

export const HealthScoreDial: React.FC<HealthScoreDialProps> = ({
  scoreData,
  size = 200,
}) => {
  const score = scoreData ? scoreData.score : 100;
  const grade = scoreData ? scoreData.grade : 'A+';
  const rating = scoreData ? scoreData.rating : 'Excellent';

  const strokeWidth = 14;
  const center = size / 2;
  const radius = center - strokeWidth - 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getTheme = () => {
    if (score >= 90) return { color: '#059669', glow: 'rgba(5, 150, 105, 0.25)', label: 'SECURE', bg: '#ecfdf5', text: '#065f46', border: '#a7f3d0' };
    if (score >= 80) return { color: '#0284c7', glow: 'rgba(2, 132, 199, 0.25)', label: 'OPTIMAL', bg: '#f0f9ff', text: '#0369a1', border: '#bae6fd' };
    if (score >= 70) return { color: '#d97706', glow: 'rgba(217, 119, 6, 0.25)', label: 'DEGRADED', bg: '#fffbeb', text: '#92400e', border: '#fde68a' };
    if (score >= 50) return { color: '#ea580c', glow: 'rgba(234, 88, 12, 0.25)', label: 'ELEVATED RISK', bg: '#fff7ed', text: '#9a3412', border: '#fed7aa' };
    return { color: '#e11d48', glow: 'rgba(225, 29, 72, 0.3)', label: 'CRITICAL ALERT', bg: '#fff1f2', text: '#9f1239', border: '#fecdd3' };
  };

  const theme = getTheme();

  return (
    <div className="flex flex-col items-center justify-center p-2 relative">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        {/* Ambient Backlight Glow */}
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-15 pointer-events-none"
          style={{ background: theme.color }}
        />

        <svg width={size} height={size} className="transform -rotate-90">
          <defs>
            <filter id="lightGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor={theme.color} floodOpacity="0.4" />
            </filter>
            <linearGradient id="scoreGradientLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor={theme.color} />
            </linearGradient>
          </defs>

          {/* Outer decorative dashed ring */}
          <circle
            cx={center}
            cy={center}
            r={radius + 8}
            stroke="rgba(0, 0, 0, 0.06)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            fill="transparent"
          />

          {/* Background track circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Progress circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke="url(#scoreGradientLight)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            filter="url(#lightGlow)"
            fill="transparent"
            style={{
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.5s ease',
            }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-4xl font-extrabold text-slate-900 tracking-tight drop-shadow-xs">
            {score}
            <span className="text-sm text-slate-400 font-sans font-normal">/100</span>
          </span>

          <div
            className="flex items-center gap-1.5 px-3 py-0.5 rounded-full mt-1.5 border shadow-2xs"
            style={{
              borderColor: theme.border,
              color: theme.text,
              backgroundColor: theme.bg,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: theme.color }} />
            <span className="font-mono text-xs font-bold tracking-wider uppercase">
              Grade {grade}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 text-center">
        <p className="text-sm font-bold tracking-wide text-slate-800 flex items-center justify-center gap-1.5">
          <span>{rating}</span>
          <span className="text-xs text-slate-400">•</span>
          <span className="font-mono text-[11px] tracking-wider text-slate-500">{theme.label}</span>
        </p>
        <span className="text-[11px] text-slate-500 font-mono">Continuous Compliance Index</span>
      </div>
    </div>
  );
};
