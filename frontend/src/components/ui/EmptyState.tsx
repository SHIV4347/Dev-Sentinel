import React from 'react';
import { ShieldCheck, LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Workspace is completely clean',
  description = 'No security violations or architectural drifts were detected.',
  icon: Icon = ShieldCheck,
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`p-8 sm:p-12 text-center rounded-2xl border flex flex-col items-center justify-center space-y-3 ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl border flex items-center justify-center shadow-inner"
        style={{
          backgroundColor: 'var(--severity-pass-subtle)',
          borderColor: 'rgba(16, 185, 129, 0.25)',
          color: 'var(--severity-pass)',
        }}
      >
        <Icon className="w-6 h-6" />
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {description}
        </p>
      </div>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] transition-all shadow-sm"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

