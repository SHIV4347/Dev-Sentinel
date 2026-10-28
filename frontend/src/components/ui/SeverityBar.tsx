import React from 'react';
import { Severity } from '../../types/api';

interface SeverityBarProps {
  counts: Partial<Record<Severity, number>>;
  total?: number;
  showLegend?: boolean;
  className?: string;
}

export const SeverityBar: React.FC<SeverityBarProps> = ({
  counts,
  total,
  showLegend = true,
  className = '',
}) => {
  const critical = counts.CRITICAL ?? 0;
  const high = counts.HIGH ?? 0;
  const medium = counts.MEDIUM ?? 0;
  const low = (counts.LOW ?? 0) + (counts.INFO ?? 0);

  const totalCalculated = total ?? critical + high + medium + low;

  if (totalCalculated === 0) {
    return (
      <div className={`space-y-1.5 ${className}`}>
        <div
          role="progressbar"
          aria-label="Severity distribution: 100% clean"
          className="h-2 w-full rounded-full border overflow-hidden flex"
          style={{
            backgroundColor: 'var(--severity-pass-subtle)',
            borderColor: 'rgba(16, 185, 129, 0.2)',
          }}
        >
          <div className="w-full h-full bg-[var(--severity-pass)] opacity-60" />
        </div>
        {showLegend && (
          <div className="flex items-center justify-between text-[11px] text-[var(--severity-pass)] font-mono">
            <span>Clean workspace</span>
            <span>0 violations</span>
          </div>
        )}
      </div>
    );
  }

  const pCrit = (critical / totalCalculated) * 100;
  const pHigh = (high / totalCalculated) * 100;
  const pMed = (medium / totalCalculated) * 100;
  const pLow = (low / totalCalculated) * 100;

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Proportional Multi-Segment Bar */}
      <div
        role="progressbar"
        aria-label={`Severity distribution: ${critical} Critical, ${high} High, ${medium} Medium, ${low} Low`}
        className="h-2.5 w-full rounded-full border overflow-hidden flex shadow-inner"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {critical > 0 && (
          <div
            style={{ width: `${pCrit}%`, backgroundColor: 'var(--severity-critical)' }}
            title={`Critical: ${critical} (${pCrit.toFixed(1)}%)`}
          />
        )}
        {high > 0 && (
          <div
            style={{ width: `${pHigh}%`, backgroundColor: 'var(--severity-high)' }}
            title={`High: ${high} (${pHigh.toFixed(1)}%)`}
          />
        )}
        {medium > 0 && (
          <div
            style={{ width: `${pMed}%`, backgroundColor: 'var(--severity-medium)' }}
            title={`Medium: ${medium} (${pMed.toFixed(1)}%)`}
          />
        )}
        {low > 0 && (
          <div
            style={{ width: `${pLow}%`, backgroundColor: 'var(--severity-low)' }}
            title={`Low: ${low} (${pLow.toFixed(1)}%)`}
          />
        )}
      </div>

      {/* Legend with tabular counters */}
      {showLegend && (
        <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[var(--severity-critical)]" />
              <span className="tabular-nums font-bold text-[var(--text-primary)]">{critical}</span> Crit
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[var(--severity-high)]" />
              <span className="tabular-nums font-bold text-[var(--text-primary)]">{high}</span> High
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[var(--severity-medium)]" />
              <span className="tabular-nums font-bold text-[var(--text-primary)]">{medium}</span> Med
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[var(--severity-low)]" />
              <span className="tabular-nums font-bold text-[var(--text-primary)]">{low}</span> Low
            </span>
          </div>
          <span className="tabular-nums font-semibold text-[var(--text-primary)]">
            {totalCalculated} Total
          </span>
        </div>
      )}
    </div>
  );
};

