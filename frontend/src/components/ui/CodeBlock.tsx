import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useToast } from './Toast';

interface CodeBlockProps {
  code: string;
  language?: string;
  highlightLine?: number | null;
  startLine?: number;
  filename?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'python',
  highlightLine,
  startLine = 1,
  filename,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const { success } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    success('Code copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.trim().split('\n');

  return (
    <div
      className={`rounded-xl border overflow-hidden font-mono text-xs ${className}`}
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Header bar if filename or language is provided */}
      <div
        className="px-3.5 py-2 border-b flex items-center justify-between text-[11px]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="flex items-center gap-2 truncate">
          {filename && <span className="font-semibold text-[var(--text-primary)] truncate">{filename}</span>}
          {language && <span className="text-[10px] uppercase font-mono opacity-60">[{language}]</span>}
        </div>
        <button
          onClick={handleCopy}
          aria-label="Copy code"
          className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-[var(--severity-pass)]" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Code Area with Line Numbers */}
      <div className="p-3 overflow-x-auto leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((lineText, idx) => {
              const currentLineNumber = startLine + idx;
              const isHighlighted = highlightLine === currentLineNumber;

              return (
                <tr
                  key={idx}
                  className={isHighlighted ? 'bg-red-500/10 text-red-200' : ''}
                >
                  <td className="w-8 pr-3 text-right select-none tabular-nums text-[var(--text-muted)] opacity-60 text-[11px]">
                    {currentLineNumber}
                  </td>
                  <td className="whitespace-pre font-mono text-[var(--text-primary)]">
                    {lineText}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

