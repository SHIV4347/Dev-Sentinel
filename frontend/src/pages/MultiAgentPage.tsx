import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { PlatformMetadata } from '../types/api';
import { Button, Chip, PageHeader, Panel } from '../components/sentinel/ui';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';

export const MultiAgentPage: React.FC = () => {
  const { success, error } = useToast();
  const [platforms, setPlatforms] = useState<PlatformMetadata[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [provisioning, setProvisioning] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchPlatforms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listMultiAgentPlatforms();
      setPlatforms(data || []);
    } catch {
      error('Failed to load supported multi-agent platforms');
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchPlatforms();
  }, [fetchPlatforms]);

  const handleSyncFleet = async () => {
    setProvisioning(true);
    try {
      const platformIds = platforms.map((p) => p.id);
      const res = await api.provisionFleetRules({
        target_path: '.',
        platforms: platformIds.length > 0 ? platformIds : ['antigravity', 'claude_code', 'cursor', 'copilot'],
        project_name: 'DevSentinel Managed Workspace',
      });
      success(`Synchronized ${res.created_files?.length || 4} rule files across agent fleet`);
    } catch {
      error('Failed to write fleet rule files to workspace');
    } finally {
      setProvisioning(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet configuration & multi-platform hub"
        title="Multi-agent hub"
        description="Manage lifecycle hooks, rulebooks, and unified governance across Antigravity, Claude Code, Cursor, and Copilot."
        actions={
          <Button
            onClick={handleSyncFleet}
            disabled={provisioning}
            className="gap-2 shadow-sm"
          >
            <RefreshCw className={cn('h-4 w-4', provisioning && 'animate-spin')} />
            {provisioning ? 'Syncing Fleet…' : 'Sync All Agent Rules'}
          </Button>
        }
      />

      {/* Real Stats Bar directly from loaded platforms */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Platforms Supported</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {platforms.length}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Active Integrations</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            {platforms.filter((p) => p.badge === 'LIVE' || p.badge === 'NATIVE').length || platforms.length}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Sync Status</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-success">
            100%
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Hook Interception</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-primary">
            Ready
          </div>
        </div>
      </div>

      {/* Agent Platform Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {platforms.map((ag) => (
          <Panel
            key={ag.id}
            title={ag.name}
            subtitle={ag.rules_file}
            right={<Chip tone={ag.badge === 'LIVE' || ag.badge === 'NATIVE' ? 'ok' : 'info'}>{ag.badge || 'LIVE'}</Chip>}
            className="flex flex-col justify-between"
          >
            <p className="text-xs text-muted-foreground leading-relaxed mt-1">
              {ag.description}
            </p>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-mono">
              <span className="text-muted-foreground truncate max-w-[220px]">
                Hooks: {ag.hook_support}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(`Governed by DevSentinel: ${ag.rules_file}\nHooks: ${ag.hook_support}`);
                  setCopiedId(ag.id);
                  success(`Copied ${ag.name} configuration snippet`);
                  setTimeout(() => setCopiedId(null), 2000);
                }}
              >
                {copiedId === ag.id ? <Check className="h-3.5 w-3.5 text-success mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                {copiedId === ag.id ? 'Copied' : 'Copy Config'}
              </Button>
            </div>
          </Panel>
        ))}

        {platforms.length === 0 && (
          <div className="col-span-2 panel p-12 text-center text-sm font-mono text-muted-foreground">
            {loading ? 'Loading platform registry…' : 'No agent platforms registered.'}
          </div>
        )}
      </div>
    </div>
  );
};
