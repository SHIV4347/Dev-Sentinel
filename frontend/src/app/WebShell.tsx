import React, { useState, useEffect } from 'react';
import {
  Shield,
  LayoutDashboard,
  AlertTriangle,
  FlaskConical,
  Code2,
  FileCheck,
  Globe,
  Settings,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { DensityToggle } from '../components/ui/DensityToggle';
import { CommandPalette, CommandAction } from '../components/ui/CommandPalette';
import { useToast } from '../components/ui/Toast';

export type WorkspaceTab =
  | 'overview'
  | 'findings'
  | 'simulator'
  | 'registry'
  | 'docs'
  | 'fleet'
  | 'settings'
  | 'design-system';

interface WebShellProps {
  activeTab: WorkspaceTab;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onBackToLanding: () => void;
  children: React.ReactNode;
}

export const WebShell: React.FC<WebShellProps> = ({
  activeTab,
  onNavigateTab,
  onBackToLanding,
  children,
}) => {
  const { user, activeWorkspace, logout } = useAuth();
  const { success } = useToast();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  // Global Cmd+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { id: 'overview' as WorkspaceTab, label: 'Overview', icon: LayoutDashboard },
    { id: 'findings' as WorkspaceTab, label: 'Findings', icon: AlertTriangle },
    { id: 'simulator' as WorkspaceTab, label: 'Sandbox Lab', icon: FlaskConical },
    { id: 'registry' as WorkspaceTab, label: 'AST Registry', icon: Code2 },
    { id: 'docs' as WorkspaceTab, label: 'Docs Health', icon: FileCheck },
    { id: 'fleet' as WorkspaceTab, label: 'Agent Fleet', icon: Globe },
    { id: 'settings' as WorkspaceTab, label: 'Settings', icon: Settings },
  ];

  const commandActions: CommandAction[] = [
    {
      id: 'nav-overview',
      title: 'Navigate to Overview',
      category: 'Navigation',
      icon: LayoutDashboard,
      shortcut: 'G O',
      onSelect: () => onNavigateTab('overview'),
    },
    {
      id: 'nav-findings',
      title: 'Navigate to Findings Explorer',
      category: 'Navigation',
      icon: AlertTriangle,
      shortcut: 'G F',
      onSelect: () => onNavigateTab('findings'),
    },
    {
      id: 'nav-sandbox',
      title: 'Open Sandbox Lab',
      category: 'Navigation',
      icon: FlaskConical,
      shortcut: 'G S',
      onSelect: () => onNavigateTab('simulator'),
    },
    {
      id: 'nav-registry',
      title: 'Browse AST Registry',
      category: 'Navigation',
      icon: Code2,
      shortcut: 'G R',
      onSelect: () => onNavigateTab('registry'),
    },
    {
      id: 'nav-docs',
      title: 'Check Docs Currency',
      category: 'Navigation',
      icon: FileCheck,
      onSelect: () => onNavigateTab('docs'),
    },
    {
      id: 'nav-fleet',
      title: 'Multi-Agent Fleet Manager',
      category: 'Navigation',
      icon: Globe,
      onSelect: () => onNavigateTab('fleet'),
    },
    {
      id: 'nav-design',
      title: 'Open Design System (Phase 2)',
      category: 'Navigation',
      icon: Shield,
      onSelect: () => onNavigateTab('design-system'),
    },
    {
      id: 'act-logout',
      title: 'Sign Out Session',
      category: 'Actions',
      icon: LogOut,
      onSelect: () => {
        logout();
        onBackToLanding();
        success('Signed out successfully');
      },
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      style={{ minHeight: '100vh' }}
    >
      {/* 1. LEFT SIDEBAR (Desktop & Tablet) */}
      <aside
        className={`hidden md:flex flex-col justify-between border-r transition-all duration-200 z-30 shrink-0 ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Top: Logo & Collapse Button */}
        <div>
          <div className="p-3.5 border-b flex items-center justify-between border-[var(--border-subtle)]">
            <button
              onClick={onBackToLanding}
              className="flex items-center gap-2.5 text-left group overflow-hidden"
              title="Return to Landing Page"
            >
              <div
                className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--brand-subtle)',
                  borderColor: 'rgba(99, 102, 241, 0.3)',
                  color: 'var(--brand-primary)',
                }}
              >
                <Shield className="w-4 h-4" />
              </div>
              {!sidebarCollapsed && (
                <div className="truncate">
                  <div className="font-bold text-sm tracking-tight font-mono text-white">DevSentinel</div>
                  <div className="text-[10px] text-[var(--text-muted)] truncate">AI Governance</div>
                </div>
              )}
            </button>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-[var(--bg-card)] transition-colors"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigateTab(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full p-2.5 rounded-xl flex items-center gap-3 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-card)]'
                  } ${sidebarCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile in Sidebar */}
        <div className="p-3 border-t border-[var(--border-subtle)]">
          <div className={`flex items-center gap-2.5 ${sidebarCollapsed ? 'justify-center' : ''}`}>
            <div
              className="w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0"
              style={{
                backgroundColor: 'var(--brand-subtle)',
                borderColor: 'rgba(99, 102, 241, 0.3)',
                color: 'var(--brand-primary)',
              }}
            >
              {user?.name?.charAt(0) || 'U'}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate text-white">{user?.name || 'Engineer'}</div>
                <div className="text-[10px] text-[var(--text-muted)] truncate font-mono">{user?.role}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header
          className="sticky top-0 z-20 border-b backdrop-blur-xl px-4 sm:px-6 py-3 flex items-center justify-between"
          style={{
            backgroundColor: 'rgba(14, 19, 31, 0.85)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {/* Left: Mobile Menu Button + Workspace Indicator */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg md:hidden text-[var(--text-muted)] hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[var(--text-secondary)]">
              <Building className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-xs">{activeWorkspace}</span>
            </div>
          </div>

          {/* Right: Cmd+K Trigger + Density + Theme + User Menu */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:text-white hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search actions</span>
              <kbd className="px-1 py-0.2 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[10px]">
                ⌘K
              </kbd>
            </button>

            <DensityToggle />
            <ThemeToggle />

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-card)] text-red-400 hover:text-red-300 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-b p-3 space-y-1"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigateTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full p-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold ${
                    isActive ? 'bg-[var(--brand-primary)] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        actions={commandActions}
      />
    </div>
  );
};

