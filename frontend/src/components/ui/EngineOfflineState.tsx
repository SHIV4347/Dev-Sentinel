import React, { useState } from 'react';
import { ServerOff, RotateCw, Copy, Check, Terminal } from 'lucide-react';
import { useToast } from './Toast';

interface EngineOfflineStateProps {
  onReconnect?: () => void;
  className?: string;
}

export const EngineOfflineState: React.FC<EngineOfflineStateProps> = ({
  onReconnect,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const { success } = useToast();

  const command = '$env:PYTHONPATH="backend"; python -m uvicorn devsentinel.api.main:app --port 8000';

  const handleCopy = () => {
    navigator.clipboard.writeText(command);
    setCopied(true);
    success('Command copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReconnect = async () => {
    if (!onReconnect) return;
    setReconnecting(true);
    try {
      await onReconnect();
    } finally {
      setTimeout(() => setReconnecting(false), 600);
    }
  };

  return (
    <div
      className={`p-6 sm:p-10 text-center rounded-2xl border flex flex-col items-center justify-center space-y-4 ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'rgba(245, 158, 11, 0.3)',
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl border flex items-center justify-center shadow-inner"
        style={{
          backgroundColor: 'var(--severity-medium-subtle)',
          borderColor: 'rgba(245, 158, 11, 0.35)',
          color: 'var(--severity-medium)',
        }}
      >
        <ServerOff className="w-6 h-6" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          DevSentinel Engine Offline
        </h3>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          The local FastAPI engine is not running on port 8000. Start it in your terminal to resume deterministic AI governance and live telemetry.
        </p>
      </div>

      {/* Copyable Launch Command */}
      <div
        className="w-full max-w-md p-3 rounded-xl border flex items-center justify-between text-left font-mono text-xs"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 truncate text-slate-300 pr-2">
          <Terminal className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{command}</span>
        </div>
        <button
          onClick={handleCopy}
          aria-label="Copy startup command"
          className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] text-slate-400 hover:text-white transition-colors shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      {onReconnect && (
        <button
          onClick={handleReconnect}
          disabled={reconnecting}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] transition-all flex items-center gap-2 shadow-sm disabled:opacity-60"
        >
          <RotateCw className={`w-3.5 h-3.5 ${reconnecting ? 'animate-spin' : ''}`} />
          <span>{reconnecting ? 'Checking Connection...' : 'Reconnect Engine'}</span>
        </button>
      )}
    </div>
  );
};

