import React from 'react';
import { AlignJustify, Rows } from 'lucide-react';
import { useTheme } from '../../lib/theme';

export const DensityToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { densityPref, toggleDensity } = useTheme();

  return (
    <button
      onClick={toggleDensity}
      type="button"
      aria-label={`Switch to ${densityPref === 'comfortable' ? 'compact' : 'comfortable'} density`}
      title={`Current: ${densityPref} density. Click to toggle.`}
      className={`p-2 rounded-xl border transition-colors flex items-center justify-center ${className}`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-secondary)',
      }}
    >
      {densityPref === 'comfortable' ? (
        <Rows className="w-4 h-4 text-slate-400" />
      ) : (
        <AlignJustify className="w-4 h-4 text-indigo-400" />
      )}
    </button>
  );
};

