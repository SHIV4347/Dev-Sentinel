import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { UserRole } from '../types/api';
import { Check, Plus, FolderGit2, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button, PageHeader, Panel } from '../components/sentinel/ui';
import { cn } from '../lib/utils';

export const SettingsPage: React.FC = () => {
  const { user, activeWorkspace, workspaces, switchWorkspace, addWorkspace, switchRole } = useAuth();
  const { success, error } = useToast();

  const [newName, setNewName] = useState('');
  const [newPath, setNewPath] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleWorkspaceChange = async (wsIdOrName: string) => {
    await switchWorkspace(wsIdOrName);
    success('Active workspace updated', wsIdOrName);
  };

  const handleRoleChange = (r: UserRole) => {
    switchRole(r);
    success('User role updated', r);
  };

  const handleAddWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameClean = newName.trim();
    const pathClean = newPath.trim();

    if (!nameClean || !pathClean) {
      error('Input required', 'Please provide both a repository name and directory path.');
      return;
    }

    try {
      setIsAdding(true);
      await addWorkspace(nameClean, pathClean);
      success('Workspace connected', `Repository "${nameClean}" is now actively monitored.`);
      setNewName('');
      setNewPath('');
    } catch (err: any) {
      error('Failed to connect workspace', err.message || 'Please check path validity.');
    } finally {
      setIsAdding(false);
    }
  };

  const roles: UserRole[] = ['Lead Architect', 'Security Officer', 'AI Engineer', 'Guest Developer'];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System preferences & tenant settings"
        title="Settings & configuration"
        description="Configure target workspace repository, enforce role personas, and review agent gating thresholds."
      />

      {/* User Profile & Role Persona */}
      <Panel title="Active User Persona & Permissions" subtitle="Simulate role-based governance and audit permissions">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground font-mono text-lg font-bold shadow-sm">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'DS'}
            </div>
            <div>
              <div className="text-base font-semibold text-foreground">{user?.name || 'Lead Architect'}</div>
              <div className="font-mono text-xs text-muted-foreground">{user?.email || 'architect@devsentinel.internal'}</div>
              <div className="font-mono text-[0.7rem] text-primary mt-0.5">Role: {user?.role || 'Lead Architect'}</div>
            </div>
          </div>

          <div className="pt-2">
            <div className="eyebrow mb-2">Switch Active Persona:</div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {roles.map((r) => {
                const isCurrent = user?.role === r;
                return (
                  <button
                    key={r}
                    onClick={() => handleRoleChange(r)}
                    className={cn(
                      'rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                      isCurrent
                        ? 'bg-card border-primary text-foreground shadow-sm'
                        : 'bg-surface border-border text-muted-foreground hover:bg-card hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{r}</span>
                      {isCurrent && <Check className="h-3.5 w-3.5 text-primary" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Panel>

      {/* Workspaces & Target Repos */}
      <Panel
        title="Monitored Repository Workspaces"
        subtitle="Each user maintains isolated repositories. Connect local codebases for telemetry and governance."
      >
        <div className="space-y-5">
          {/* List of user's workspaces */}
          {workspaces.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface/50 p-6 text-center">
              <FolderGit2 className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
              <div className="text-sm font-semibold text-foreground">No repositories connected yet</div>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                Connect your first project folder below to start running live static analysis and AI guardrails.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {workspaces.map((ws) => {
                const isActive = ws.is_active || activeWorkspace === ws.name;
                return (
                  <button
                    key={ws.id}
                    onClick={() => handleWorkspaceChange(ws.id)}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-all cursor-pointer flex items-center justify-between',
                      isActive
                        ? 'bg-card border-primary ring-1 ring-primary/20 text-foreground shadow-sm'
                        : 'bg-surface border-border text-muted-foreground hover:bg-card hover:text-foreground'
                    )}
                  >
                    <div className="truncate pr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground truncate">{ws.name}</span>
                        {isActive && (
                          <span className="rounded bg-primary/10 text-primary font-mono text-[0.65rem] px-1.5 py-0.5 font-bold">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-xs text-muted-foreground truncate mt-1" title={ws.path}>
                        {ws.path}
                      </div>
                    </div>
                    {isActive ? (
                      <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    ) : (
                      <ArrowRight className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Connect New Workspace Form */}
          <div className="pt-3 border-t border-border">
            <div className="eyebrow mb-2">Connect New Project Repository:</div>
            <form onSubmit={handleAddWorkspace} className="grid gap-3 sm:grid-cols-12 items-end">
              <div className="sm:col-span-5">
                <label className="text-xs font-medium text-foreground block mb-1">Project Name</label>
                <input
                  type="text"
                  placeholder="e.g. Payments Backend"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="text-xs font-medium text-foreground block mb-1">Local Directory Path</label>
                <input
                  type="text"
                  placeholder="e.g. . or C:\Projects\MyService"
                  value={newPath}
                  onChange={(e) => setNewPath(e.target.value)}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="default"
                  className="w-full h-9 flex items-center justify-center gap-1.5 text-xs"
                  disabled={isAdding}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Connect
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Panel>
    </div>
  );
};
