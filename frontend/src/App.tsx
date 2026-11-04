import React, { useState, useEffect, useCallback } from 'react';
import { ComplianceReport } from './types/api';
import { api } from './lib/api/client';
import { useAuth } from './context/AuthContext';
import { useAppMode } from './lib/useAppMode';
import { ToastProvider } from './components/ui/Toast';

// Shells
import { WebShell, WorkspaceTab } from './app/WebShell';
import { DockShell } from './app/DockShell';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OverviewPage } from './pages/OverviewPage';
import { FindingsPage } from './pages/FindingsPage';
import { SimulatorLabPage } from './pages/SimulatorLabPage';
import { RegistryPage } from './pages/RegistryPage';
import { DocsHealthPage } from './pages/DocsHealthPage';
import { MultiAgentPage } from './pages/MultiAgentPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { SettingsPage } from './pages/SettingsPage';
import { DesignSystemPage } from './pages/DesignSystemPage';

export const App: React.FC = () => {
  const { isExtension } = useAppMode();
  const { isAuthenticated, user, engineOnline, activeWorkspaceItem } = useAuth();

  // App display views: landing, auth, or mission control (app)
  const [viewMode, setViewMode] = useState<'landing' | 'auth' | 'app'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path.includes('design-system')) return 'app';
      if (path.includes('login') || path.includes('register')) return 'auth';
      const hasToken =
        localStorage.getItem('devsentinel_auth_token') ||
        sessionStorage.getItem('devsentinel_auth_token');
      if (hasToken) return 'app';
    }
    return 'landing';
  });
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');

  // Live Telemetry from real backend
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [registryCount, setRegistryCount] = useState<number>(0);
  const [staleDocsCount, setStaleDocsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  // Check URL pathname for direct route navigation (e.g. /design-system)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path.includes('design-system')) {
        setViewMode('app');
        setActiveTab('design-system');
      } else if (path.includes('login') || path.includes('register')) {
        setViewMode('auth');
      }
    }
  }, []);

  const loadComplianceData = useCallback(async () => {
    setLoading(true);
    const targetWsPath = activeWorkspaceItem?.path || '.';
    try {
      const [repRes, regRes, docsRes] = await Promise.allSettled([
        api.getComplianceReport(targetWsPath),
        api.getRegistryComponents(1, 1),
        api.auditDocs(targetWsPath),
      ]);

      if (repRes.status === 'fulfilled') {
        setReport(repRes.value);
      }
      if (regRes.status === 'fulfilled') {
        setRegistryCount(regRes.value.total);
      }
      if (docsRes.status === 'fulfilled') {
        setStaleDocsCount(docsRes.value.stale_count);
      }
    } catch (err) {
      console.error('Failed to load compliance report:', err);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspaceItem]);

  useEffect(() => {
    loadComplianceData();
  }, [loadComplianceData]);

  const handleExport = async (format: 'markdown' | 'html' | 'json') => {
    const targetWsPath = activeWorkspaceItem?.path || '.';
    try {
      const content = await api.exportReport(targetWsPath, format);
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

  // 1. EXTENSION DOCK VIEW (?mode=extension)
  if (isExtension) {
    return (
      <ToastProvider>
        <DockShell
          report={report}
          loading={loading}
          onRefresh={loadComplianceData}
          onOpenFull={() => {
            if (typeof window !== 'undefined') {
              window.open(window.location.origin, '_blank');
            }
          }}
        />
      </ToastProvider>
    );
  }

  // 2. PUBLIC LANDING PAGE
  if (viewMode === 'landing') {
    return (
      <ToastProvider>
        <LandingPage
          onLaunchDashboard={() => {
            if (
              isAuthenticated ||
              (typeof window !== 'undefined' &&
                (localStorage.getItem('devsentinel_auth_token') ||
                  sessionStorage.getItem('devsentinel_auth_token')))
            ) {
              setViewMode('app');
            } else {
              setViewMode('auth');
            }
          }}
          onOpenAuth={() => setViewMode('auth')}
          onOpenExtensionDock={() => {
            window.location.search = '?mode=extension';
          }}
        />
      </ToastProvider>
    );
  }

  // 3. AUTH PAGE (Login / Register / Personas)
  if (viewMode === 'auth') {
    return (
      <ToastProvider>
        <AuthPage
          onSuccess={() => setViewMode('app')}
          onBackToLanding={() => setViewMode('landing')}
        />
      </ToastProvider>
    );
  }

  // 4. FULL MISSION CONTROL (WEB SHELL)
  return (
    <ToastProvider>
      <WebShell
        activeTab={activeTab}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onBackToLanding={() => setViewMode('landing')}
        findingsCount={report?.total_violations}
        staleDocsCount={staleDocsCount}
      >
        {activeTab === 'overview' && (
          <OverviewPage
            report={report}
            registryCount={registryCount}
            loading={loading}
            engineOnline={engineOnline}
            onRefresh={loadComplianceData}
            onExport={handleExport}
            onNavigateTab={(tab) => setActiveTab(tab as WorkspaceTab)}
          />
        )}

        {activeTab === 'findings' && (
          <FindingsPage
            violations={report?.violations ?? []}
            loading={loading}
            onRefresh={loadComplianceData}
          />
        )}

        {activeTab === 'simulator' && (
          <SimulatorLabPage />
        )}

        {activeTab === 'registry' && (
          <RegistryPage />
        )}

        {activeTab === 'docs' && (
          <DocsHealthPage />
        )}

        {activeTab === 'fleet' && (
          <MultiAgentPage />
        )}

        {activeTab === 'analyzer' && (
          <AnalyzerPage />
        )}

        {activeTab === 'settings' && (
          <SettingsPage />
        )}

        {activeTab === 'design-system' && (
          <DesignSystemPage />
        )}
      </WebShell>
    </ToastProvider>
  );
};
