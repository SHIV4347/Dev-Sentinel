import React, { useState, useEffect } from 'react';
import {
  Globe,
  FileCode,
  Copy,
  Check,
  CheckCircle2,
  Cpu,
  FolderPlus,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { AgentRuleFile, PlatformMetadata } from '../types/api';

export const MultiAgentPage: React.FC = () => {
  const [platforms, setPlatforms] = useState<PlatformMetadata[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'antigravity',
    'claude_code',
    'cursor',
    'copilot',
    'github_actions',
  ]);
  const [projectName, setProjectName] = useState<string>('DevSentinel Fleet');
  const [targetPath, setTargetPath] = useState<string>('.');

  const [loading, setLoading] = useState<boolean>(false);
  const [provisioning, setProvisioning] = useState<boolean>(false);
  const [previewFiles, setPreviewFiles] = useState<AgentRuleFile[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [provisionMessage, setProvisionMessage] = useState<string | null>(null);

  useEffect(() => {
    loadPlatforms();
    generatePreview();
  }, []);

  const loadPlatforms = async () => {
    try {
      const data = await api.listMultiAgentPlatforms();
      setPlatforms(data);
    } catch (err) {
      console.error('Failed to load platforms', err);
    }
  };

  const generatePreview = async () => {
    setLoading(true);
    setProvisionMessage(null);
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
    } catch (err: any) {
      console.error('Failed to generate preview', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePlatform = (id: string) => {
    if (selectedPlatforms.includes(id)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter((p) => p !== id));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  const handleProvision = async () => {
    setProvisioning(true);
    setProvisionMessage(null);
    try {
      const res = await api.provisionFleetRules({
        target_path: targetPath,
        project_name: projectName,
        platforms: selectedPlatforms,
        include_ci: true,
      });
      setProvisionMessage(res.message || 'Governance rules provisioned successfully!');
    } catch (err: any) {
      setProvisionMessage(`Provisioning failed: ${err.message}`);
    } finally {
      setProvisioning(false);
    }
  };

  const handleCopyContent = (content: string, index: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-600">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Multi-Agent Platform & Fleet Hub
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                  Milestone 6
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Generate and provision unified engineering standards across all AI coding agent ecosystems.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={generatePreview}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs active:scale-[0.98] transition-all flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Rules
          </button>
          <button
            onClick={handleProvision}
            disabled={provisioning}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            {provisioning ? 'Provisioning...' : 'Provision to Workspace'}
          </button>
        </div>
      </div>

      {/* Provision status message */}
      {provisionMessage && (
        <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 text-indigo-900 text-xs font-medium flex items-center gap-2.5 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>{provisionMessage}</span>
        </div>
      )}

      {/* Configuration Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Configuration form */}
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl border border-slate-200/90 p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600" />
              Target Ecosystem Configuration
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Project Display Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Target Workspace Path
                </label>
                <input
                  type="text"
                  value={targetPath}
                  onChange={(e) => setTargetPath(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Select Agent Platforms to Govern:
              </label>

              <div className="space-y-2">
                {platforms.map((p) => {
                  const isChecked = selectedPlatforms.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      onClick={() => handleTogglePlatform(p.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        isChecked
                          ? 'bg-indigo-50/60 border-indigo-300 text-slate-900 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">{p.name}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
                            {p.rules_file}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{p.hook_support}</p>
                      </div>

                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                          isChecked
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Rules Preview Inspector */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm flex flex-col h-full min-h-[500px]">
            {/* Tab strip of preview files */}
            <div className="bg-slate-900 p-2 border-b border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {previewFiles.map((f, idx) => (
                  <button
                    key={f.path}
                    onClick={() => setActivePreviewIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                      activePreviewIndex === idx
                        ? 'bg-indigo-600 text-white shadow-xs font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5" />
                    {f.path}
                  </button>
                ))}
              </div>

              {previewFiles[activePreviewIndex] && (
                <button
                  onClick={() =>
                    handleCopyContent(
                      previewFiles[activePreviewIndex].content,
                      activePreviewIndex
                    )
                  }
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1 transition-all"
                >
                  {copiedIndex === activePreviewIndex ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Code Content Viewport */}
            <div className="p-4 flex-1 bg-slate-950 font-mono text-xs text-slate-200 overflow-auto max-h-[560px] leading-relaxed">
              {previewFiles[activePreviewIndex] ? (
                <pre>{previewFiles[activePreviewIndex].content}</pre>
              ) : (
                <div className="flex items-center justify-center h-48 text-slate-500">
                  Select platforms and click "Refresh Rules" to preview generated files.
                </div>
              )}
            </div>

            {/* Description footer */}
            {previewFiles[activePreviewIndex] && (
              <div className="p-3 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>{previewFiles[activePreviewIndex].description}</span>
                <span className="text-indigo-400 font-bold uppercase text-[10px]">
                  Target: {previewFiles[activePreviewIndex].platform}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
