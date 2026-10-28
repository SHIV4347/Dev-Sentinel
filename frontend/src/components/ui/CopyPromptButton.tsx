import React, { useState } from 'react';
import { Sparkles, Check } from 'lucide-react';
import { Violation } from '../../types/api';
import { editorBridge } from '../../lib/editorBridge';
import { useToast } from './Toast';

interface CopyPromptButtonProps {
  violation: Violation;
  className?: string;
  size?: 'sm' | 'md';
}

export const CopyPromptButton: React.FC<CopyPromptButtonProps> = ({
  violation,
  className = '',
  size = 'md',
}) => {
  const [copied, setCopied] = useState(false);
  const { success } = useToast();

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();

    const promptText = [
      `[DevSentinel Advisory: Fix Required]`,
      `Rule: ${violation.rule_id} (${violation.severity})`,
      `File: ${violation.file_path}${violation.line_number ? `:${violation.line_number}` : ''}`,
      `Issue: ${violation.message}`,
      violation.snippet ? `Snippet:\n\`\`\`\n${violation.snippet}\n\`\`\`` : '',
      violation.recommendation ? `Instructed Remediation: ${violation.recommendation}` : '',
      `Please rewrite this code cleanly following the instructed remediation.`,
    ]
      .filter(Boolean)
      .join('\n\n');

    await editorBridge.copyPrompt(promptText);
    setCopied(true);
    success('Agent prompt copied', 'Ready to paste directly into your AI chat');
    setTimeout(() => setCopied(false), 2000);
  };

  const isCompact = size === 'sm';

  return (
    <button
      onClick={handleCopy}
      type="button"
      className={`inline-flex items-center gap-1.5 font-semibold rounded-lg border transition-all ${
        isCompact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      } ${
        copied
          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
          : 'bg-indigo-600/15 border-indigo-500/35 text-indigo-300 hover:bg-indigo-600/25 hover:border-indigo-500/60'
      } ${className}`}
      title="Copy ready-to-paste instruction for AI Coding Agent"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-400" />}
      <span>{copied ? 'Prompt Copied' : 'Copy Prompt for Agent'}</span>
    </button>
  );
};

