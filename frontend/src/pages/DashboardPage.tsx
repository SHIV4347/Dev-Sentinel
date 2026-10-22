import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Code2,
  RefreshCw,
  Download,
  AlertTriangle,
  Eye,
  ArrowRight,
  Cpu,
  Globe,
  Play,
} from 'lucide-react';
import { ComplianceReport, Violation } from '../types/api';
import { Button } from '../components/shared/Button';
import { Card } from '../components/shared/Card';
import { MetricCard } from '../components/shared/MetricCard';
import { HealthScoreDial } from '../components/shared/HealthScoreDial';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { AuditFeed } from '../features/AuditFeed';

export interface DashboardPageProps {
  report: ComplianceReport | null;
  registryCount: number;
  loading: boolean;
  onRefresh: () => void;
  onExport: (format: 'markdown' | 'html' | 'json') => void;
  onNavigateTab: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  report,
  registryCount,
  loading,
  onRefresh,
  onExport,
  onNavigateTab,
}) => {
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);

  const totalViolations = report?.total_violations ?? 0;
  const secViolations = report?.security_violations_count ?? 0;
  const stdViolations = report?.standards_violations_count ?? 0;
  const filesScanned = report?.total_files_scanned ?? 0;
  const bySeverity = report?.by_severity ?? {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
    INFO: 0,
  };

  const criticalAndHigh = (report?.violations ?? []).filter(
    (v) => v.severity === 'CRITICAL' || v.severity === 'HIGH'
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Welcome / Actions Bar (Clean Enterprise Light Theme) */}
      <div className="relative overflow-hidden p-6 md:p-8 glass-panel-glow rounded-3xl border border-indigo-200/70 shadow-sm bg-gradient-to-r from-white via-indigo-50/20 to-purple-50/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-200/20 via-purple-200/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Antigravity Governance Engine • Online
              </span>
              <span className="text-xs text-slate-500 font-mono hidden sm:inline">• Active Policy: Strict</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
              <span>Security & AI Guardrails Command</span>
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              Observes and guides Google Antigravity pair programming. Enforces architectural boundaries,
              AST component reuse, and blocks hardcoded credential leaks at the tool level.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              onClick={onRefresh}
              disabled={loading}
              className="bg-white border-slate-300 text-slate-700 hover:text-slate-900 shadow-2xs"
            >
              {loading ? 'Analyzing Workspace...' : 'Run Fast Scan'}
            </Button>

            <Button
              variant="primary"
              size="md"
              icon={<Download className="w-4 h-4" />}
              onClick={() => onExport('markdown')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20"
            >
              Export Audit (.md)
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Grid: Health Score Dial & Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          title="Repository Health Index"
          subtitle="Real-time security & architectural compliance"
          className="flex flex-col items-center justify-between"
          glow={report?.health_score ? report.health_score.score >= 80 : true}
        >
          <div className="py-2 w-full flex justify-center">
            <HealthScoreDial scoreData={report?.health_score} size={210} />
          </div>

          <div className="w-full mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
            <span className="font-mono">
              Deductions: -{100 - (report?.health_score?.score ?? 100)} pts
            </span>
            <button
              onClick={() => onNavigateTab('reporter')}
              className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
            >
              <span>Full Audit Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </Card>

        {/* 4 Telemetry Metric Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            label="Total Policy Violations"
            value={totalViolations}
            subtext={`${secViolations} Security Findings + ${stdViolations} Code Standards`}
            icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
            color={totalViolations === 0 ? 'success' : totalViolations > 5 ? 'danger' : 'warning'}
            badge={totalViolations === 0 ? 'CLEAN' : `${totalViolations} ACTIVE`}
          />

          <MetricCard
            label="Hardcoded Secrets & Exploits"
            value={secViolations}
            subtext="Bandit AST analysis & high-precision entropy regex"
            icon={<ShieldAlert className="w-5 h-5 text-rose-500" />}
            color={secViolations === 0 ? 'success' : 'danger'}
            badge={secViolations === 0 ? 'SHIELD ARMED' : 'EXPOSURES DETECTED'}
          />

          <MetricCard
            label="Reusable Components Catalog"
            value={registryCount}
            subtext="Indexed AST functions, classes, and models"
            icon={<Code2 className="w-5 h-5 text-sky-600" />}
            color="cyan"
            badge="REUSE REGISTRY"
          />

          <MetricCard
            label="Python Source Modules"
            value={filesScanned}
            subtext="Excludes test fixtures & dependencies from prod metrics"
            icon={<Cpu className="w-5 h-5 text-indigo-600" />}
            color="indigo"
            badge="ACTIVE SCOPE"
          />
        </div>
      </div>

      {/* Mission Control Command Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigateTab('simulator')}
          className="p-4 rounded-2xl border border-indigo-200/90 bg-gradient-to-r from-indigo-50/80 to-purple-50/50 hover:bg-indigo-100/50 hover:shadow-md transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
              <Play className="w-4 h-4 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">Simulator Sandbox</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded-full bg-indigo-100 text-indigo-700">
                  Interactive Lab
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Test real-time hook gates & secret leaks</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onNavigateTab('multi_agent')}
          className="p-4 rounded-2xl border border-purple-200/90 bg-gradient-to-r from-purple-50/80 to-pink-50/40 hover:bg-purple-100/50 hover:shadow-md transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-600 text-white shadow-xs">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">Multi-Agent Fleet</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded-full bg-purple-100 text-purple-700">
                  Milestone 6
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Claude Code, Cursor & Copilot rules</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onNavigateTab('registry')}
          className="p-4 rounded-2xl border border-cyan-200/90 bg-gradient-to-r from-cyan-50/80 to-blue-50/40 hover:bg-cyan-100/50 hover:shadow-md transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-600 text-white shadow-xs">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">Component Registry</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded-full bg-cyan-100 text-cyan-700">
                  {registryCount} Indexed
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Search shared AST functions & models</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all" />
        </button>
      </div>

      {/* Severity Breakdown Bar */}
      <Card title="Violation Severity Telemetry" subtitle="Multi-tiered risk distribution across repository code">
        <div className="space-y-4">
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner border border-slate-200">
            {totalViolations === 0 ? (
              <div
                className="h-full bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white tracking-wider"
                style={{ width: '100%' }}
              >
                100% CLEAN
              </div>
            ) : (
              <>
                <div
                  style={{
                    width: `${((bySeverity.CRITICAL ?? 0) / totalViolations) * 100}%`,
                  }}
                  className="bg-rose-600 h-full transition-all duration-500"
                  title={`Critical: ${bySeverity.CRITICAL ?? 0}`}
                />
                <div
                  style={{
                    width: `${((bySeverity.HIGH ?? 0) / totalViolations) * 100}%`,
                  }}
                  className="bg-orange-500 h-full transition-all duration-500"
                  title={`High: ${bySeverity.HIGH ?? 0}`}
                />
                <div
                  style={{
                    width: `${((bySeverity.MEDIUM ?? 0) / totalViolations) * 100}%`,
                  }}
                  className="bg-amber-400 h-full transition-all duration-500"
                  title={`Medium: ${bySeverity.MEDIUM ?? 0}`}
                />
                <div
                  style={{
                    width: `${((bySeverity.LOW ?? 0) / totalViolations) * 100}%`,
                  }}
                  className="bg-sky-500 h-full transition-all duration-500"
                  title={`Low: ${bySeverity.LOW ?? 0}`}
                />
                <div
                  style={{
                    width: `${((bySeverity.INFO ?? 0) / totalViolations) * 100}%`,
                  }}
                  className="bg-slate-400 h-full transition-all duration-500"
                  title={`Info: ${bySeverity.INFO ?? 0}`}
                />
              </>
            )}
          </div>

          {/* Legend Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {[
              { label: 'Critical', count: bySeverity.CRITICAL ?? 0, color: 'bg-rose-500' },
              { label: 'High', count: bySeverity.HIGH ?? 0, color: 'bg-orange-500' },
              { label: 'Medium', count: bySeverity.MEDIUM ?? 0, color: 'bg-amber-400' },
              { label: 'Low', count: bySeverity.LOW ?? 0, color: 'bg-sky-500' },
              { label: 'Info', count: bySeverity.INFO ?? 0, color: 'bg-slate-400' },
            ].map((sev) => (
              <div
                key={sev.label}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/90 shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${sev.color}`} />
                  <span className="text-xs text-slate-700 font-semibold">{sev.label}</span>
                </div>
                <span className="font-mono text-xs font-bold text-slate-900">{sev.count}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Two-Column Telemetry: Live Audit Feed & Priority Remediations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Antigravity Hook Audit Feed */}
        <AuditFeed />

        {/* Priority Remediations Card */}
        <Card
          title="Priority Remediations"
          subtitle="Urgent architectural and security issues requiring developer review"
          action={
            <button
              onClick={() => onNavigateTab('violations')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
            >
              <span>All Findings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
        >
          {criticalAndHigh.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-900">Zero Critical or High Vulnerabilities</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs font-medium">
                No secrets or severe security risks detected in monitored source files.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {criticalAndHigh.slice(0, 5).map((v, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-white transition-all text-xs shadow-2xs"
                >
                  <div className="space-y-1 pr-3">
                    <div className="flex items-center gap-2">
                      <Badge severity={v.severity}>{v.severity}</Badge>
                      <span className="font-mono text-slate-500 text-[11px] font-semibold">{v.rule_id}</span>
                    </div>
                    <p className="text-slate-900 font-bold">{v.message}</p>
                    <p className="font-mono text-[11px] text-slate-500 truncate max-w-xs">
                      {v.file_path} {v.line_number ? `:${v.line_number}` : ''}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Eye className="w-3.5 h-3.5" />}
                    onClick={() => setSelectedViolation(v)}
                    className="shrink-0"
                  >
                    Inspect
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Code Snippet Modal */}
      {selectedViolation && (
        <Modal
          isOpen={!!selectedViolation}
          onClose={() => setSelectedViolation(null)}
          title={`Violation: ${selectedViolation.rule_id}`}
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="flex items-center gap-3">
              <Badge severity={selectedViolation.severity}>{selectedViolation.severity}</Badge>
              <span className="text-slate-900 font-sans font-bold text-sm">
                {selectedViolation.message}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <p className="text-slate-500 text-[11px]">Location:</p>
              <p className="text-indigo-600 font-mono text-xs font-semibold">
                {selectedViolation.file_path}
                {selectedViolation.line_number ? ` (Line ${selectedViolation.line_number})` : ''}
              </p>
            </div>

            {selectedViolation.snippet && (
              <div className="space-y-1">
                <p className="text-slate-500 text-[11px]">Offending Code Snippet:</p>
                <pre className="p-3.5 bg-slate-900 rounded-xl border border-rose-500/30 text-rose-300 text-xs overflow-x-auto whitespace-pre-wrap font-mono">
                  {selectedViolation.snippet}
                </pre>
              </div>
            )}

            {selectedViolation.recommendation && (
              <div className="p-3.5 bg-indigo-50 rounded-xl border border-indigo-200 space-y-1 font-sans">
                <p className="text-indigo-800 font-bold text-xs">Remediation Guide:</p>
                <p className="text-slate-700 text-xs leading-relaxed font-medium">
                  {selectedViolation.recommendation}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
