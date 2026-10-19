import React from 'react';
import { HealthScore } from '../../types/api';

export interface HealthScoreDialProps {
  scoreData?: HealthScore;
  size?: number;
}

export const HealthScoreDial: React.FC<HealthScoreDialProps> = ({
  scoreData,
  size = 180,
}) => {
  const score = scoreData ? scoreData.score : 100;
  const grade = scoreData ? scoreData.grade : 'A+';
  const rating = scoreData ? scoreData.rating : 'Excellent';

  const strokeWidth = 12;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getGradeColor = () => {
    if (score >= 90) return '#10b981'; // emerald
    if (score >= 80) return '#06b6d4'; // cyan
    if (score >= 70) return '#f59e0b'; // amber
    if (score >= 50) return '#f97316'; // orange
    return '#ef4444'; // rose
  };

  const color = getGradeColor();

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: 'stroke-dashoffset 1s ease-in-out, stroke 0.5s ease',
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold text-white tracking-tight">{score}</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full mt-1 border" style={{ borderColor: `${color}60`, color, backgroundColor: `${color}15` }}>
            Grade {grade}
          </span>
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-300">{rating}</p>
      <span className="text-xs text-slate-500">Repository Health Index</span>
    </div>
  );
};
