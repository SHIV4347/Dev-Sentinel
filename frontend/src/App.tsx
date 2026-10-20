import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  LayoutDashboard,
  AlertTriangle,
  Code2,
  Layers,
  FileText,
  Activity,
  Github,
} from 'lucide-react';
import { ComplianceReport } from './types/api';
import { api } from './lib/api/client';
import { DashboardPage } from './pages/DashboardPage';
import { ViolationsPage } from './pages/ViolationsPage';
import { RegistryPage } from './pages/RegistryPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { ReporterPage } from './pages/ReporterPage';

type Tab = 'dashboard' | 'violations' | 'registry' | 'analyzer' | 'reporter';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [registryCount, setRegistryCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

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
      {/* Top Navigation Header (Light Theme / Frosted Glass) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/85 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & App Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 p-0.5 shadow-md shadow-indigo-500/15 flex items-center justify-center">
                <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                  <Shield className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg tracking-tight gradient-text">DevSentinel</span>
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Governance Core
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">AI Engineering Guardrails & Intel</p>
              </div>
            </div>

            {/* Navigation Tabs (Apple / Stripe Segmented Pill Control) */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 shadow-inner">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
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
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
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
                onClick={() => setActiveTab('registry')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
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
                onClick={() => setActiveTab('analyzer')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'analyzer'
                    ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-purple-600" />
                Topology
              </button>

              <button
                onClick={() => setActiveTab('reporter')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'reporter'
                    ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/40'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-slate-600" />
                Audits
              </button>
            </nav>

            {/* Backend Connectivity Badge */}
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border shadow-xs ${
                  backendOnline
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span className="font-semibold">{backendOnline ? 'Core API Online' : 'Core API Offline'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex overflow-x-auto px-4 py-2 border-t border-slate-200 gap-2 bg-slate-50">
          {(['dashboard', 'violations', 'registry', 'analyzer', 'reporter'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap capitalize ${
                activeTab === t ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardPage
            report={report}
            registryCount={registryCount}
            loading={loading}
            onRefresh={loadAllData}
            onExport={handleExport}
            onNavigateTab={(tab) => setActiveTab(tab as Tab)}
          />
        )}

        {activeTab === 'violations' && (
          <ViolationsPage
            violations={report?.violations ?? []}
            loading={loading}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === 'registry' && <RegistryPage />}

        {activeTab === 'analyzer' && <AnalyzerPage />}

        {activeTab === 'reporter' && <ReporterPage report={report} />}
      </main>

      {/* Global Footer */}
      <footer className="border-t border-slate-200/90 bg-white py-6 text-xs text-slate-500 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span className="font-medium">DevSentinel Governance Layer • Built for Google Antigravity & Pair Programming</span>
          </div>
          <div className="flex items-center gap-4 text-slate-600 font-mono text-[11px]">
            <span>FastAPI: :8000</span>
            <span>Vite UI: :5173</span>
            <span className="flex items-center gap-1 font-sans font-medium text-indigo-600">
              <Github className="w-3.5 h-3.5 text-slate-700" /> Antigravity Core
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
