import React, { useState, useEffect, useCallback } from 'react';
import {
  Globe,
  FileCode,
  Copy,
  Check,
  Cpu,
  FolderPlus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { AgentRuleFile, PlatformMetadata } from '../types/api';
import { PlatformCard } from '../components/ui/PlatformCard';
import { CodeBlock } from '../components/ui/CodeBlock';
import { useToast } from '../components/ui/Toast';

export const MultiAgentPage: React.FC = () => {
  const { error, success, warning, info } = useToast();
  const [platforms, setPlatforms] = useState<PlatformMetadata[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'antigravity',
    'claude_code',
    'cursor',
    'copilot',
  ]);
  const [projectName, setProjectName] = useState<string>('DevSentinel Fleet');
  const [targetPath, setTargetPath] = useState<string>('.');

  const [loading, setLoading] = useState<boolean>(false);
  const [provisioning, setProvisioning] = useState<boolean>(false);
  const [previewFiles, setPreviewFiles] = useState<AgentRuleFile[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState<number>(0);
  const [copiedFile, setCopiedFile] = useState(false);

  const loadPlatforms = useCallback(async () => {
    try {
      const data = await api.listMultiAgentPlatforms();
      setPlatforms(data);
    } catch (err: unknown) {
      console.error('Failed to load platforms', err);
      error('Failed to load platform registry');
    }
  }, [error]);

  const generatePreview = useCallback(async () => {
    setLoading(true);
    try {
      const files = await api.generateRulesPreview({
        target_path: targetPath,
        project_name: projectName,
        platforms: selectedPlatforms,
        include_ci: true,
      });
      setPreviewFiles(files);
      if (files.length > 0 && activePreviewIndex >= files.length) {
        setActivePreviewIndex(0);
      }
    } catch (err: unknown) {
      console.error('Failed to generate preview', err);
      error('Failed to generate rules preview');
    } finally {
      setLoading(false);
    }
  }, [targetPath, projectName, selectedPlatforms, activePreviewIndex, error]);

  useEffect(() => {
    loadPlatforms();
    generatePreview();
  }, [loadPlatforms, generatePreview]);

  const handleTogglePlatform = (id: string) => {
    if (selectedPlatforms.includes(id)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter((p) => p !== id));
      } else {
        warning('Selection Protected', 'At least one platform must remain selected');
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  const handleProvisionAll = async () => {
    setProvisioning(true);
    try {
      const res = await api.provisionFleetRules({
        target_path: targetPath,
        project_name: projectName,
        platforms: selectedPlatforms,
        include_ci: true,
      });
      success('Fleet Provisioned', res.message || 'Governance rules provisioned successfully to workspace!');
      generatePreview();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Provisioning failed';
      error('Provisioning Failed', msg);
    } finally {
      setProvisioning(false);
    }
  };

  const handleProvisionSingle = async (platformId: string) => {
    setProvisioning(true);
    try {
      const res = await api.provisionFleetRules({
        target_path: targetPath,
        project_name: projectName,
        platforms: [platformId],
        include_ci: false,
      });
      success('Platform Provisioned', res.message || `Provisioned rules for ${platformId}`);
      generatePreview();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Provisioning failed';
      error('Provisioning Failed', msg);
    } finally {
      setProvisioning(false);
    }
  };

  const handleCopyFileContent = () => {
    const activeFile = previewFiles[activePreviewIndex];
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      setCopiedFile(true);
      info('File Copied', `Copied ${activeFile.path} content to clipboard`);
      setTimeout(() => setCopiedFile(false), 2000);
    }
  };

  const activeFile = previewFiles[activePreviewIndex];

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* 1. Header Bar */}
      <div
        className="p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Multi-Agent Platform & Fleet Hub
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 font-bold uppercase">
                Fleet Governance
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              One authoritative rule source fanning out to Google Antigravity, Claude Code, Cursor, and GitHub Copilot.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={generatePreview}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] font-mono text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            Regenerate Preview
          </button>

          <button
            onClick={handleProvisionAll}
            disabled={provisioning}
            className="px-4 py-2 rounded-lg bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-white font-mono text-xs font-bold tracking-wide transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 flex items-center gap-2 cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            {provisioning ? 'Provisioning...' : 'Provision Fleet Rules'}
          </button>
        </div>
      </div>

      {/* 2. Platform Cards Grid (4 Platforms) */}
      <div className="space-y-2">
        <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1.5 px-0.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Supported Autonomous Agent Ecosystems:</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {platforms.map((p) => {
            const isSelected = selectedPlatforms.includes(p.id);
            return (
              <div key={p.id} className="relative">
                <PlatformCard
                  platform={p}
                  isConfigured={isSelected}
                  onPreview={() => {
                    if (!isSelected) handleTogglePlatform(p.id);
                    const idx = previewFiles.findIndex((f) => f.path.includes(p.rules_file));
                    if (idx >= 0) setActivePreviewIndex(idx);
                  }}
                  onProvision={() => handleProvisionSingle(p.id)}
                  provisioning={provisioning}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Workbench Split View: Target Config on Left, Rule Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Fleet Target Settings (4 Cols) */}
        <div
          className="lg:col-span-4 rounded-xl border p-4 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)] font-mono text-xs font-bold text-[var(--text-primary)]">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>Target Workspace Configuration</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono font-medium text-[var(--text-muted)] uppercase mb-1">
                Project Name
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-primary)] font-mono focus:outline-none focus:border-[var(--brand-primary)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-medium text-[var(--text-muted)] uppercase mb-1">
                Workspace Directory Path
              </label>
              <input
                type="text"
                value={targetPath}
                onChange={(e) => setTargetPath(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--text-primary)] font-mono focus:outline-none focus:border-[var(--brand-primary)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-medium text-[var(--text-muted)] uppercase mb-1.5">
                Toggle Fleet Targets:
              </label>
              <div className="space-y-1.5">
                {platforms.map((p) => {
                  const isChecked = selectedPlatforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleTogglePlatform(p.id)}
                      className={`w-full p-2.5 rounded-lg border text-left font-mono text-xs transition-colors cursor-pointer flex items-center justify-between ${
                        isChecked
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-bold text-[var(--text-primary)]">{p.name}</span>
                        <span className="text-[10px] text-[var(--text-muted)] truncate">({p.rules_file})</span>
                      </div>
                      <div className={`w-4 h-4 rounded flex items-center justify-center border text-[10px] ${
                        isChecked ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                      }`}>
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Generated Rules Preview (8 Cols) */}
        <div
          className="lg:col-span-8 rounded-xl border flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {/* File Tab Strip */}
          <div className="p-2 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {previewFiles.map((file, idx) => (
                <button
                  key={file.path}
                  onClick={() => setActivePreviewIndex(idx)}
                  className={`px-3 py-1 rounded-md text-xs font-mono font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activePreviewIndex === idx
                      ? 'bg-[var(--brand-primary)] text-white font-bold'
                      : 'text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>{file.path}</span>
                </button>
              ))}
            </div>

            {activeFile && (
              <button
                onClick={handleCopyFileContent}
                className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-xs font-mono text-[var(--text-secondary)] hover:text-white transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile ? 'Copied' : 'Copy File'}</span>
              </button>
            )}
          </div>

          {/* Active File Content Viewer */}
          <div className="flex-1 p-4 overflow-y-auto min-h-[420px] max-h-[580px] bg-[var(--bg-canvas)]">
            {loading ? (
              <div className="h-full flex items-center justify-center font-mono text-xs text-[var(--text-muted)]">
                Rendering platform rules templates...
              </div>
            ) : activeFile ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] pb-2 border-b border-[var(--border-subtle)]">
                  <span>File: <code className="text-indigo-400 font-bold">{activeFile.path}</code></span>
                  <span>{activeFile.content.split('\n').length} lines</span>
                </div>
                <CodeBlock
                  code={activeFile.content}
                  language={activeFile.path.endsWith('.json') ? 'json' : 'markdown'}
                />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center font-mono text-xs text-[var(--text-muted)]">
                Select a platform above to preview generated governance rules.
              </div>
            )}
          </div>

          <div className="p-3 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)] bg-[var(--bg-surface)]">
            <span>Deterministic rule fanout</span>
            <span>Single source of truth</span>
          </div>
        </div>
      </div>
    </div>
  );
};
