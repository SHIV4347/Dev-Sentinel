import React from 'react';
import { HealthGrade } from '../../types/api';

interface HealthGaugeProps {
  score: number;
  grade: HealthGrade | string;
  rating?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const HealthGauge: React.FC<HealthGaugeProps> = ({
  score,
  grade,
  rating,
  size = 140,
  strokeWidth = 10,
  className = '',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const offset = circumference - (clampedScore / 100) * circumference;

  // Grade color scheme
  const getColor = (g: string) => {
    switch (g) {
      case 'A+':
      case 'A':
        return 'var(--severity-pass)';
      case 'B':
        return '#38bdf8';
      case 'C':
        return 'var(--severity-medium)';
      case 'D':
        return 'var(--severity-high)';
      default:
        return 'var(--severity-critical)';
    }
  };

  const strokeColor = getColor(grade);

  return (
    <div
      role="progressbar"
      aria-valuenow={clampedScore}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Project Health Grade ${grade}, Score ${clampedScore} of 100`}
      className={`relative inline-flex flex-col items-center justify-center ${className}`}
    >
      <svg width={size} height={size} className="rotate-[-90deg]">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
        />
      </svg>

      {/* Inside Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="text-3xl font-extrabold tracking-tight font-mono leading-none"
          style={{ color: strokeColor }}
        >
          {grade}
        </span>
        <span className="text-xs font-semibold tabular-nums text-slate-300 mt-1">
          {clampedScore}<span className="text-[10px] text-slate-500">/100</span>
        </span>
        {rating && (
          <span className="text-[10px] font-medium text-slate-400 mt-0.5 max-w-[80px] truncate">
            {rating}
          </span>
        )}
      </div>
    </div>
  );
};

