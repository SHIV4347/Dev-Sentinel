import React from 'react';
import { PlatformMetadata } from '../../types/api';
import { Check, Cpu, FileCode, ArrowRight } from 'lucide-react';

interface PlatformCardProps {
  platform: PlatformMetadata;
  isConfigured?: boolean;
  onPreview?: () => void;
  onProvision?: () => void;
  provisioning?: boolean;
  className?: string;
}

export const PlatformCard: React.FC<PlatformCardProps> = ({
  platform,
  isConfigured = false,
  onPreview,
  onProvision,
  provisioning = false,
  className = '',
}) => {
  return (
    <div
      className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 transition-all hover:border-[var(--border-strong)] ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--brand-subtle)',
                borderColor: 'rgba(99, 102, 241, 0.25)',
                color: 'var(--brand-primary)',
              }}
            >
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-[var(--text-primary)]">
                {platform.name}
              </div>
              <div className="text-[10px] font-mono text-[var(--text-muted)]">
                {platform.badge}
              </div>
            </div>
          </div>

          {isConfigured && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold"
              style={{
                backgroundColor: 'var(--severity-pass-subtle)',
                borderColor: 'rgba(16, 185, 129, 0.3)',
                color: 'var(--severity-pass)',
              }}
            >
              <Check className="w-3 h-3" />
              <span>Configured</span>
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {platform.description}
        </p>

        {/* Rules File Indicator */}
        <div
          className="p-2.5 rounded-lg border flex items-center justify-between text-[11px] font-mono"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-1.5 text-[var(--text-secondary)] truncate">
            <FileCode className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate">{platform.rules_file}</span>
          </div>
          <span className="text-[10px] text-[var(--text-muted)] shrink-0">
            {platform.hook_support}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-[var(--border-subtle)]">
        {onPreview && (
          <button
            onClick={onPreview}
            className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] transition-colors"
          >
            Preview Rules
          </button>
        )}
        {onProvision && (
          <button
            onClick={onProvision}
            disabled={provisioning}
            className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] transition-all flex items-center justify-center gap-1 shadow-sm disabled:opacity-60"
          >
            <span>{provisioning ? 'Writing...' : 'Provision'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

