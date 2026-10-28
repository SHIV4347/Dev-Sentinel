import React, { useState } from 'react';
import { Violation } from '../../types/api';
import { SeverityBadge } from './SeverityBadge';
import { CopyPromptButton } from './CopyPromptButton';
import { CodeBlock } from './CodeBlock';
import { ChevronRight, ExternalLink, Lightbulb } from 'lucide-react';
import { editorBridge } from '../../lib/editorBridge';

interface FindingAccordionProps {
  violation: Violation;
  defaultExpanded?: boolean;
  className?: string;
}

export const FindingAccordion: React.FC<FindingAccordionProps> = ({
  violation,
  defaultExpanded = false,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const handleJumpToLine = (e: React.MouseEvent) => {
    e.stopPropagation();
    editorBridge.openFile(violation.file_path, violation.line_number ?? 1, violation.column_number ?? 1);
  };

  return (
    <div
      className={`rounded-xl border transition-all ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: isExpanded ? 'var(--border-strong)' : 'var(--border-subtle)',
      }}
    >
      {/* Collapsed Header Summary */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        className="w-full p-3 flex items-center justify-between text-left transition-colors hover:bg-[var(--bg-card-hover)] rounded-xl"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-3">
          <ChevronRight
            className={`w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 transition-transform ${
              isExpanded ? 'rotate-90 text-[var(--brand-primary)]' : ''
            }`}
          />
          <SeverityBadge severity={violation.severity} size="sm" />
          <span className="font-semibold text-xs text-[var(--text-primary)] truncate">
            {violation.message}
          </span>
          <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0 hidden sm:inline">
            {violation.file_path.split(/[\\/]/).pop()}
            {violation.line_number ? `:${violation.line_number}` : ''}
          </span>
        </div>

        <span className="text-[10px] font-mono font-bold text-[var(--brand-primary)] shrink-0 px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
          {violation.rule_id}
        </span>
      </button>

      {/* Expanded Details Pane */}
      {isExpanded && (
        <div
          className="p-3.5 border-t space-y-3"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          {/* File location with Jump to line */}
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-[var(--text-secondary)] truncate">
              {violation.file_path}
              {violation.line_number ? ` (line ${violation.line_number})` : ''}
            </span>
            <button
              onClick={handleJumpToLine}
              className="inline-flex items-center gap-1 text-[var(--brand-primary)] hover:underline shrink-0 font-semibold"
              title="Open file in editor"
            >
              <span>Jump to Line</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          {/* Offending Code Snippet */}
          {violation.snippet && (
            <CodeBlock
              code={violation.snippet}
              startLine={violation.line_number ?? 1}
              highlightLine={violation.line_number}
            />
          )}

          {/* Remediation Guidance */}
          {violation.recommendation && (
            <div
              className="p-3 rounded-lg border flex items-start gap-2.5 text-xs"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                <span className="font-bold text-[var(--text-primary)]">Remediation: </span>
                <span className="text-[var(--text-secondary)]">{violation.recommendation}</span>
              </div>
            </div>
          )}

          {/* Bottom Actions */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              Rule: {violation.rule_id}
            </span>
            <CopyPromptButton violation={violation} size="sm" />
          </div>
        </div>
      )}
    </div>
  );
};

