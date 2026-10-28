import React from 'react';
import { HealthGrade } from '../../types/api';

interface MiniGaugeProps {
  score: number;
  grade: HealthGrade | string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const MiniGauge: React.FC<MiniGaugeProps> = ({
  score,
  grade,
  size = 28,
  strokeWidth = 3,
  className = '',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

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
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      title={`Health Grade ${grade} (${clamped}/100)`}
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
          fill="none"
        />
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
        />
      </svg>
      <span
        className="absolute text-[11px] font-extrabold font-mono leading-none"
        style={{ color: strokeColor }}
      >
        {grade}
      </span>
    </div>
  );
};

