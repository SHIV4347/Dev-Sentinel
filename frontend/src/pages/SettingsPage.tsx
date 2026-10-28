import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../lib/theme';
import { useToast } from '../components/ui/Toast';
import { UserRole } from '../types/api';
import {
  Building,
  Shield,
  Sun,
  Moon,
  Laptop,
  AlignJustify,
  Rows,
  LogOut,
  Check,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, activeWorkspace, workspaces, logout, switchWorkspace, switchRole } = useAuth();
  const { themePref, setTheme, densityPref, setDensity } = useTheme();
  const { success } = useToast();

  const handleWorkspaceChange = (ws: string) => {
    switchWorkspace(ws);
    success('Active workspace updated', ws);
  };

  const handleRoleChange = (r: UserRole) => {
    switchRole(r);
    success('User role updated', r);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-[var(--text-primary)]">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
          Platform Preferences & Profile
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Configure active repository workspace, role permissions, theme, and UI density.
        </p>
      </div>

      {/* 1. User Profile & Role Card */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between border-b pb-4 border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl border flex items-center justify-center font-bold text-base shadow-sm"
              style={{
                backgroundColor: 'var(--brand-subtle)',
                borderColor: 'rgba(99, 102, 241, 0.3)',
                color: 'var(--brand-primary)',
              }}
            >
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="font-bold text-sm text-[var(--text-primary)]">
                {user?.name || 'Developer Session'}
              </div>
              <div className="text-xs text-[var(--text-secondary)] font-mono">
                {user?.email || 'dev@enterprise.local'}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="px-3 py-1.5 rounded-xl border text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 border-red-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Role Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>Assigned Engineering Role</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['Lead Architect', 'Security Officer', 'AI Engineer'] as UserRole[]).map((r) => {
              const isSelected = user?.role === r;
              return (
                <button
                  key={r}
                  onClick={() => handleRoleChange(r)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-600/15 border-indigo-500/50 text-white font-bold'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <span className="text-xs">{r}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[var(--brand-primary)]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Workspace Selector */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Building className="w-4 h-4 text-cyan-400" />
            <span>Active Repository Workspace</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Select the directory root analyzed by AST and living documentation scanners.
          </p>
        </div>

        <div className="space-y-2">
          {workspaces.map((ws) => {
            const isSelected = activeWorkspace === ws;
            return (
              <button
                key={ws}
                onClick={() => handleWorkspaceChange(ws)}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between text-xs transition-colors font-mono ${
                  isSelected
                    ? 'bg-indigo-600/15 border-indigo-500/50 text-[var(--brand-primary)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <span>{ws}</span>
                {isSelected && <Check className="w-4 h-4 text-[var(--brand-primary)]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Theme & Density Preferences */}
      <div
        className="p-6 rounded-2xl border space-y-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Theme */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-secondary)]">
            Interface Theme
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setTheme('dark')}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                themePref === 'dark'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark (Default)</span>
            </button>
            <button
              onClick={() => setTheme('light')}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                themePref === 'light'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                themePref === 'system'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>System</span>
            </button>
          </div>
        </div>

        {/* Density */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-secondary)]">
            Information Density
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDensity('comfortable')}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                densityPref === 'comfortable'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Rows className="w-3.5 h-3.5" />
              <span>Comfortable (40px)</span>
            </button>
            <button
              onClick={() => setDensity('compact')}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                densityPref === 'compact'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white font-bold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <AlignJustify className="w-3.5 h-3.5" />
              <span>Compact (28px)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
