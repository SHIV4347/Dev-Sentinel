import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shield,
  LayoutDashboard,
  AlertTriangle,
  Code2,
  FileText,
  Activity,
  Github,
  Zap,
  Globe,
  Users,
  LogOut,
  Sidebar,
  ChevronDown,
  Play,
  Home,
  Check,
  Building,
} from 'lucide-react';
import { ComplianceReport } from './types/api';
import { api } from './lib/api/client';
import { useAuth, WORKSPACES, DEMO_USERS } from './context/AuthContext';
import { AuthModal } from './components/shared/AuthModal';

// Pages & Features
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ViolationsPage } from './pages/ViolationsPage';
import { SimulatorLabPage } from './pages/SimulatorLabPage';
import { RegistryPage } from './pages/RegistryPage';
import { MultiAgentPage } from './pages/MultiAgentPage';
import { ReporterPage } from './pages/ReporterPage';
import { ExtensionSidebarView } from './features/ExtensionSidebarView';

type ViewMode = 'landing' | 'workspace' | 'extension';
type WorkspaceTab = 'dashboard' | 'violations' | 'simulator' | 'registry' | 'multi_agent' | 'reporter';

export const App: React.FC = () => {
  const { user, activeWorkspace, logout, switchWorkspace, switchRole } = useAuth();

  const [viewMode, setViewMode] = useState<ViewMode>('workspace');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [registryCount, setRegistryCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  // Menus & Modals
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [userMenuOpen, setUserMenuOpen] = useState<boolean>(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState<boolean>(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const workspaceMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (workspaceMenuRef.current && !workspaceMenuRef.current.contains(event.target as Node)) {
        setWorkspaceMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Health check
      try {
        await api.checkHealth();
        setBackendOnline(true);
      } catch {
        setBackendOnline(false);
      }

      // 2. Load Compliance Report
      const rep = await api.getComplianceReport('.');
      setReport(rep);

      // 3. Load Registry Count
      const reg = await api.getRegistryComponents(1, 1);
      setRegistryCount(reg.total);
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleExport = async (format: 'markdown' | 'html' | 'json') => {
    try {
      const content = await api.exportReport('.', format);
      const extensions = { markdown: 'md', html: 'html', json: 'json' };
      const blob = new Blob([content], {
        type: format === 'html' ? 'text/html' : 'text/markdown',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `devsentinel-audit.${extensions[format]}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/85 backdrop-blur-md shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo & Main Switcher */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('landing')}
                className="flex items-center gap-2.5 text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 p-0.5 shadow-md shadow-indigo-500/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                    <Shield className="w-5 h-5 text-indigo-600" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-lg tracking-tight gradient-text">DevSentinel</span>
                    <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      v0.6.0
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">AI Engineering Governance</p>
                </div>
              </button>

              {/* Workspace Switcher (When authenticated) */}
              {viewMode === 'workspace' && (
                <div className="relative hidden xl:block ml-2" ref={workspaceMenuRef}>
                  <button
                    onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 font-semibold transition-all"
                  >
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span className="max-w-[150px] truncate">{activeWorkspace}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {workspaceMenuOpen && (
                    <div className="absolute left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 text-xs">
                      <div className="px-2 py-1 text-[10px] font-mono font-bold uppercase text-slate-400">
                        Active Repositories
                      </div>
                      {WORKSPACES.map((ws) => (
                        <button
                          key={ws}
                          onClick={() => {
                            switchWorkspace(ws);
                            setWorkspaceMenuOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between transition-colors ${
                            activeWorkspace === ws
                              ? 'bg-indigo-50 text-indigo-700 font-bold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{ws}</span>
                          {activeWorkspace === ws && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navigation Tabs (Workspace vs Landing Mode) */}
            {viewMode === 'workspace' ? (
              <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 shadow-inner">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'dashboard'
                      ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-indigo-500" />
                  Dashboard
                </button>

                <button
                  onClick={() => setActiveTab('violations')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'violations'
                      ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Violations
                  {report && report.total_violations > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-50 text-rose-700 border border-rose-200 font-mono">
                      {report.total_violations}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('simulator')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'simulator'
                      ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 text-purple-600 fill-purple-100" />
                  Simulator Lab
                </button>

                <button
                  onClick={() => setActiveTab('registry')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'registry'
                      ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-600" />
                  Registry
                  {registryCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-50 text-indigo-600 font-mono">
                      {registryCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('multi_agent')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'multi_agent'
                      ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-purple-600" />
                  Multi-Agent
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-purple-50 text-purple-700 font-mono font-bold">
                    M6
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('reporter')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'reporter'
                      ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-slate-600" />
                  Audits
                </button>
              </nav>
            ) : (
              <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
                <button onClick={() => setViewMode('landing')} className="hover:text-indigo-600 transition-colors">
                  Overview
                </button>
                <button
                  onClick={() => {
                    setViewMode('workspace');
                    setActiveTab('simulator');
                  }}
                  className="hover:text-indigo-600 transition-colors"
                >
                  Simulator Lab
                </button>
                <button
                  onClick={() => {
                    setViewMode('workspace');
                    setActiveTab('multi_agent');
                  }}
                  className="hover:text-indigo-600 transition-colors"
                >
                  Multi-Agent Hub
                </button>
                <a
                  href="https://github.com/SHIV4347/dev-sentinel"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-slate-900 transition-colors flex items-center gap-1"
                >
                  GitHub <Github className="w-3.5 h-3.5" />
                </a>
              </nav>
            )}

            {/* Right Action Controls */}
            <div className="flex items-center gap-2.5">
              {/* Core API online pill */}
              <div
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                  backendOnline
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
                title={backendOnline ? 'FastAPI daemon active on port 8000' : 'Backend daemon is unreachable'}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                <span className="font-semibold">{backendOnline ? 'API 8000' : 'Offline'}</span>
              </div>

              {/* Mode Toggle: Extension Dock vs Full View */}
              <button
                onClick={() => setViewMode(viewMode === 'extension' ? 'workspace' : 'extension')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  viewMode === 'extension'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50'
                }`}
                title="Toggle Compact IDE Extension Sidebar Mode"
              >
                <Sidebar className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Extension Dock</span>
              </button>

              {/* Primary Launch / Workspace toggle */}
              {viewMode === 'landing' ? (
                <button
                  onClick={() => setViewMode('workspace')}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all"
                >
                  <Zap className="w-3.5 h-3.5 fill-white" />
                  <span>Open Mission Control</span>
                </button>
              ) : (
                <button
                  onClick={() => setViewMode('landing')}
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 text-xs font-semibold shadow-2xs"
                >
                  <Home className="w-3.5 h-3.5 text-slate-400" />
                  <span>Landing Page</span>
                </button>
              )}

              {/* User Persona Profile Dropdown */}
              <div className="relative" ref={userMenuRef}>
                {user ? (
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1 pl-2.5 rounded-full bg-slate-100 hover:bg-slate-200/70 border border-slate-200 transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-700 hidden sm:inline">{user.name}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 hidden md:inline">
                      {user.role}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold flex items-center justify-center text-xs shadow-2xs">
                      {user.name.charAt(0)}
                    </div>
                  </button>
                ) : (
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-xs hover:bg-slate-800 transition-colors flex items-center gap-1"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                )}

                {/* User Dropdown Menu */}
                {userMenuOpen && user && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 z-50 animate-fade-in text-xs space-y-2">
                    <div className="pb-2 border-b border-slate-100">
                      <div className="font-bold text-slate-900 text-sm">{user.name}</div>
                      <div className="text-slate-400 font-mono text-[11px] truncate">{user.email}</div>
                      <span className="mt-1.5 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {user.role}
                      </span>
                    </div>

                    {/* Switch role quick options */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">
                        Switch Persona
                      </span>
                      {DEMO_USERS.map((demo) => (
                        <button
                          key={demo.id}
                          onClick={() => {
                            switchRole(demo.role);
                            setUserMenuOpen(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                            user.role === demo.role ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-50'
                          }`}
                        >
                          <span>{demo.name} ({demo.role})</span>
                          {user.role === demo.role && <Check className="w-3 h-3 text-indigo-600" />}
                        </button>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setAuthModalOpen(true);
                          setUserMenuOpen(false);
                        }}
                        className="text-xs text-indigo-600 font-semibold hover:underline"
                      >
                        Account Details
                      </button>
                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="text-xs text-rose-600 font-bold hover:underline flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        {viewMode === 'workspace' && (
          <div className="lg:hidden flex overflow-x-auto px-4 py-2 border-t border-slate-200 gap-2 bg-slate-50">
            {(
              [
                ['dashboard', 'Dashboard'],
                ['violations', 'Violations'],
                ['simulator', 'Simulator Lab'],
                ['registry', 'Registry'],
                ['multi_agent', 'Multi-Agent'],
                ['reporter', 'Audits'],
              ] as [WorkspaceTab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap capitalize ${
                  activeTab === t ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Viewport Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mode 1: Public SaaS Landing Page */}
        {viewMode === 'landing' && (
          <LandingPage
            onLaunchDashboard={() => {
              setViewMode('workspace');
              setActiveTab('dashboard');
            }}
            onOpenSimulator={() => {
              setViewMode('workspace');
              setActiveTab('simulator');
            }}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {/* Mode 2: IDE Extension Sidebar Mode */}
        {viewMode === 'extension' && (
          <div className="py-4">
            <ExtensionSidebarView
              report={report}
              loading={loading}
              onRefresh={loadAllData}
              onExpandToFull={() => setViewMode('workspace')}
            />
          </div>
        )}

        {/* Mode 3: Workspace Cockpit */}
        {viewMode === 'workspace' && (
          <>
            {activeTab === 'dashboard' && (
              <DashboardPage
                report={report}
                registryCount={registryCount}
                loading={loading}
                onRefresh={loadAllData}
                onExport={handleExport}
                onNavigateTab={(tab) => {
                  if (tab === 'simulator') setActiveTab('simulator');
                  else if (tab === 'multi_agent') setActiveTab('multi_agent');
                  else if (tab === 'registry') setActiveTab('registry');
                  else if (tab === 'violations') setActiveTab('violations');
                  else if (tab === 'reporter') setActiveTab('reporter');
                  else setActiveTab('dashboard');
                }}
              />
            )}

            {activeTab === 'violations' && (
              <ViolationsPage
                violations={report?.violations ?? []}
                loading={loading}
                onRefresh={loadAllData}
              />
            )}

            {activeTab === 'simulator' && <SimulatorLabPage onRefresh={loadAllData} />}

            {activeTab === 'registry' && <RegistryPage />}

            {activeTab === 'multi_agent' && <MultiAgentPage />}

            {activeTab === 'reporter' && <ReporterPage report={report} />}
          </>
        )}
      </main>

      {/* Global Footer */}
      <footer className="border-t border-slate-200/90 bg-white py-6 text-xs text-slate-500 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span className="font-medium">DevSentinel AI Governance Core • Antigravity • Claude Code • Cursor • Copilot</span>
          </div>
          <div className="flex items-center gap-4 text-slate-600 font-mono text-[11px]">
            <span>FastAPI: :8000</span>
            <span>Vite UI: :3001</span>
            <button
              onClick={() => setViewMode(viewMode === 'extension' ? 'workspace' : 'extension')}
              className="text-indigo-600 font-semibold hover:underline flex items-center gap-1 font-sans"
            >
              <Sidebar className="w-3 h-3" />
              {viewMode === 'extension' ? 'Exit Extension Mode' : 'Open in Extension Mode'}
            </button>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
};
