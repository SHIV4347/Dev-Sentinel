import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Failed to load data',
  message = 'An unexpected error occurred while communicating with the backend.',
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`p-6 sm:p-10 text-center rounded-2xl border flex flex-col items-center justify-center space-y-3 ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'rgba(239, 68, 68, 0.25)',
      }}
    >
      <div
        className="w-11 h-11 rounded-2xl border flex items-center justify-center"
        style={{
          backgroundColor: 'var(--severity-critical-subtle)',
          borderColor: 'rgba(239, 68, 68, 0.3)',
          color: 'var(--severity-critical)',
        }}
      >
        <AlertCircle className="w-5 h-5" />
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {message}
        </p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5 transition-all shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry Request</span>
        </button>
      )}
    </div>
  );
};

