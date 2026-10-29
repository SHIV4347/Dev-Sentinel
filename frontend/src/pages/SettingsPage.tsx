import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { UserRole } from '../types/api';
import { Check } from 'lucide-react';
import { PageHeader, Panel } from '../components/sentinel/ui';
import { api } from '../lib/api/client';
import { cn } from '../lib/utils';

export const SettingsPage: React.FC = () => {
  const { user, activeWorkspace, switchWorkspace, switchRole } = useAuth();
  const { success } = useToast();
  const [availableWorkspaces, setAvailableWorkspaces] = useState<string[]>([]);

  useEffect(() => {
    const fetchWs = async () => {
      try {
        const list = await api.getWorkspaces();
        if (list && list.length > 0) {
          setAvailableWorkspaces(list);
        }
      } catch {
        // use default
      }
    };
    fetchWs();
  }, []);

  const handleWorkspaceChange = (ws: string) => {
    switchWorkspace(ws);
    success('Active workspace updated', ws);
  };

  const handleRoleChange = (r: UserRole) => {
    switchRole(r);
    success('User role updated', r);
  };

  const roles: UserRole[] = ['Lead Architect', 'Security Officer', 'AI Engineer', 'Guest Developer'];

  const workspaceList = availableWorkspaces.length > 0
    ? availableWorkspaces
    : ['Dev Sentinel (Active Local Repository)', 'devsentinel-governance-core', 'frontend-mission-control'];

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
      <Panel title="Monitored Repository Workspaces" subtitle="Dynamically fetched from backend /auth/workspaces endpoint">
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {workspaceList.map((ws) => {
              const active = activeWorkspace === ws;
              return (
                <button
                  key={ws}
                  onClick={() => handleWorkspaceChange(ws)}
                  className={cn(
                    'rounded-xl border p-4 text-left transition-all cursor-pointer flex items-center justify-between',
                    active
                      ? 'bg-card border-primary text-foreground shadow-sm'
                      : 'bg-surface border-border text-muted-foreground hover:bg-card hover:text-foreground'
                  )}
                >
                  <div>
                    <div className="text-sm font-medium text-foreground">{ws}</div>
                    <div className="font-mono text-xs text-muted-foreground">Target path: .</div>
                  </div>
                  {active && <Check className="h-4 w-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </Panel>
    </div>
  );
};
