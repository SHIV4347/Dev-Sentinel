import React from 'react';
import { Severity } from '../../types/api';
import { ShieldAlert, AlertTriangle, AlertCircle, Info, ShieldCheck } from 'lucide-react';

interface SeverityBadgeProps {
  severity: Severity | 'PASS' | string;
  size?: 'sm' | 'md';
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  size = 'md',
  className = '',
}) => {
  const normalized = severity.toUpperCase();

  const config = {
    CRITICAL: {
      label: 'Critical',
      icon: ShieldAlert,
      bg: 'var(--severity-critical-subtle)',
      text: 'var(--severity-critical)',
      border: 'rgba(239, 68, 68, 0.25)',
    },
    HIGH: {
      label: 'High',
      icon: AlertTriangle,
      bg: 'var(--severity-high-subtle)',
      text: 'var(--severity-high)',
      border: 'rgba(249, 115, 22, 0.25)',
    },
    MEDIUM: {
      label: 'Medium',
      icon: AlertCircle,
      bg: 'var(--severity-medium-subtle)',
      text: 'var(--severity-medium)',
      border: 'rgba(245, 158, 11, 0.25)',
    },
    LOW: {
      label: 'Low',
      icon: Info,
      bg: 'var(--severity-low-subtle)',
      text: 'var(--severity-low)',
      border: 'rgba(100, 116, 139, 0.25)',
    },
    INFO: {
      label: 'Info',
      icon: Info,
      bg: 'var(--severity-low-subtle)',
      text: 'var(--severity-low)',
      border: 'rgba(100, 116, 139, 0.25)',
    },
    PASS: {
      label: 'Pass',
      icon: ShieldCheck,
      bg: 'var(--severity-pass-subtle)',
      text: 'var(--severity-pass)',
      border: 'rgba(16, 185, 129, 0.25)',
    },
  }[normalized] || {
    label: normalized,
    icon: Info,
    bg: 'var(--severity-low-subtle)',
    text: 'var(--severity-low)',
    border: 'var(--border-subtle)',
  };

  const Icon = config.icon;
  const isCompact = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono font-bold uppercase rounded-md border tracking-wider select-none shrink-0 ${
        isCompact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
      } ${className}`}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        borderColor: config.border,
      }}
    >
      <Icon className={isCompact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      <span>{config.label}</span>
    </span>
  );
};

