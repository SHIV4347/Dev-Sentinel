import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  AlertTriangle,
  TerminalSquare,
  Box,
  FileText,
  Bot,
  Activity,
  Settings,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Bell,
  Menu,
  X,
  Palette,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CommandPalette, CommandAction } from '../components/ui/CommandPalette';
import { useToast } from '../components/ui/Toast';
import { Logo } from '../components/sentinel/ui';
import { cn } from '../lib/utils';

export type WorkspaceTab =
  | 'overview'
  | 'findings'
  | 'simulator'
  | 'registry'
  | 'docs'
  | 'fleet'
  | 'analyzer'
  | 'settings'
  | 'design-system';

interface WebShellProps {
  activeTab: WorkspaceTab;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onBackToLanding: () => void;
  findingsCount?: number;
  staleDocsCount?: number;
  children: React.ReactNode;
}

export const WebShell: React.FC<WebShellProps> = ({
  activeTab,
  onNavigateTab,
  onBackToLanding,
  findingsCount,
  staleDocsCount,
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
    { id: 'overview' as WorkspaceTab, label: 'Mission control', icon: LayoutDashboard },
    { id: 'findings' as WorkspaceTab, label: 'Findings', icon: AlertTriangle, count: findingsCount !== undefined && findingsCount > 0 ? String(findingsCount) : undefined },
    { id: 'simulator' as WorkspaceTab, label: 'Simulator lab', icon: TerminalSquare },
    { id: 'registry' as WorkspaceTab, label: 'Registry', icon: Box },
    { id: 'docs' as WorkspaceTab, label: 'Docs health', icon: FileText, count: staleDocsCount !== undefined && staleDocsCount > 0 ? String(staleDocsCount) : undefined },
    { id: 'fleet' as WorkspaceTab, label: 'Agent hub', icon: Bot },
    { id: 'analyzer' as WorkspaceTab, label: 'Analyzer', icon: Activity },
    { id: 'settings' as WorkspaceTab, label: 'Settings', icon: Settings },
    { id: 'design-system' as WorkspaceTab, label: 'Design System', icon: Palette },
  ];

  const commandActions: CommandAction[] = [
    {
      id: 'nav-overview',
      title: 'Navigate to Mission Control',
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
      title: 'Open Simulator Lab',
      category: 'Navigation',
      icon: TerminalSquare,
      shortcut: 'G S',
      onSelect: () => onNavigateTab('simulator'),
    },
    {
      id: 'nav-registry',
      title: 'Browse Component Registry',
      category: 'Navigation',
      icon: Box,
      shortcut: 'G R',
      onSelect: () => onNavigateTab('registry'),
    },
    {
      id: 'nav-docs',
      title: 'Check Docs Health',
      category: 'Navigation',
      icon: FileText,
      shortcut: 'G D',
      onSelect: () => onNavigateTab('docs'),
    },
    {
      id: 'nav-fleet',
      title: 'Multi-Agent Fleet Manager',
      category: 'Navigation',
      icon: Bot,
      shortcut: 'G A',
      onSelect: () => onNavigateTab('fleet'),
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
    <div className="flex min-h-screen bg-background text-foreground">
      {/* 1. DESKTOP / TABLET SIDEBAR */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-sidebar p-4 transition-all duration-200 lg:flex shadow-xs",
          sidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Top Logo & Back to Landing */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-2 text-left cursor-pointer transition-opacity hover:opacity-85"
            title="DevSentinel Mission Control"
          >
            <Logo />
          </button>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-card hover:text-foreground border border-transparent hover:border-border transition-colors cursor-pointer"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Workspace Switcher Tag */}
        {!sidebarCollapsed && (
          <div className="eyebrow mt-5 mb-2 px-3 text-muted-foreground truncate" title={activeWorkspace}>
            {activeWorkspace || "Dev Sentinel (Active)"}
          </div>
        )}

        {/* Navigation items */}
        <nav className="flex flex-col gap-1 mt-2 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigateTab(item.id)}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer text-left select-none",
                  active
                    ? "bg-card text-foreground font-semibold shadow-xs border border-border/80"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                  sidebarCollapsed && "justify-center px-2"
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className={cn("h-4 w-4 shrink-0 transition-colors", active ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.count && (
                      <span className="rounded bg-destructive/15 px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-destructive">
                        {item.count}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Fleet Status Card */}
        {!sidebarCollapsed ? (
          <div className="mt-auto rounded-xl border border-border bg-card p-3.5 text-foreground shadow-xs">
            <div className="eyebrow text-muted-foreground">Fleet Status</div>
            <div className="mt-2 flex items-center justify-between text-xs font-mono">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                Active governance
              </span>
              <span className="text-primary font-bold">100%</span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-border flex items-center justify-between">
              <div className="truncate pr-2">
                <div className="text-xs font-semibold text-foreground truncate">{user?.name || "Developer Session"}</div>
                <div className="text-[0.68rem] text-muted-foreground truncate">{user?.role || "Lead Architect"}</div>
              </div>
              <button
                onClick={() => {
                  logout();
                  onBackToLanding();
                  success('Signed out successfully');
                }}
                className="text-muted-foreground hover:text-destructive p-1 rounded-md hover:bg-surface transition-colors cursor-pointer"
                title="Sign out of DevSentinel"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-auto flex flex-col items-center gap-3 pt-4 border-t border-border">
            <span className="h-2 w-2 rounded-full bg-emerald-600" title="Governance Fleet Active" />
            <button
              onClick={() => {
                logout();
                onBackToLanding();
                success('Signed out successfully');
              }}
              className="text-muted-foreground hover:text-destructive p-1 rounded hover:bg-card transition-colors cursor-pointer"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>

      {/* 2. MOBILE OVERLAY DRAWER */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-72 border-r border-border bg-sidebar p-5 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <Logo />
              <button
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5 mt-6 flex-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigateTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer text-left",
                      active
                        ? "bg-card text-foreground font-semibold shadow-xs border border-border/80"
                        : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} />
                    <span className="flex-1">{item.label}</span>
                    {item.count && (
                      <span className="rounded bg-destructive/15 px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-destructive">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-border pt-4">
              <div className="mb-3 px-1">
                <div className="text-xs font-semibold text-foreground">{user?.name || "Developer Session"}</div>
                <div className="text-[0.68rem] text-muted-foreground">{user?.email}</div>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                  onBackToLanding();
                  success('Signed out successfully');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT CONTAINER */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:px-8">
          <button
            className="lg:hidden text-foreground p-1 rounded-md hover:bg-accent"
            aria-label="Open menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Quick Search Palette Trigger */}
          <button
            onClick={() => setCmdOpen(true)}
            className="flex h-9 w-full max-w-md items-center gap-2.5 rounded-lg border border-border bg-surface px-3 text-sm text-muted-foreground transition-colors hover:border-primary/50 text-left cursor-pointer"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
            <span className="truncate">Search rules, files, AST components…</span>
            <kbd className="ml-auto hidden rounded border border-border/80 bg-card px-1.5 font-mono text-[0.65rem] font-semibold sm:inline">
              ⌘K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={() => onBackToLanding()}
              className="text-xs font-medium text-muted-foreground hover:text-foreground hidden sm:block px-2.5 py-1 rounded-md hover:bg-accent transition-colors"
            >
              Public Portal
            </button>

            <button
              aria-label="Notifications"
              className="relative grid h-9 w-9 place-items-center rounded-lg border border-border bg-card hover:bg-accent transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-caramel" />
            </button>

            {/* User Initials Avatar */}
            <div
              className="grid h-9 w-9 place-items-center rounded-lg bg-primary font-mono text-xs font-bold text-primary-foreground shadow-sm cursor-pointer"
              title={user?.name || "Architect"}
            >
              {user?.name ? user.name.slice(0, 2).toUpperCase() : "DS"}
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 md:p-8">
          {children}
        </main>
      </div>

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        actions={commandActions}
      />
    </div>
  );
};
