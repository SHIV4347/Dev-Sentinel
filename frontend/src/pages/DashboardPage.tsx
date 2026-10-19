import React, { useState } from 'react';
import {
  ShieldAlert,
  Code2,
  FolderTree,
  FileCheck,
  RefreshCw,
  Download,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { ComplianceReport, Violation } from '../types/api';
import { Button } from '../components/shared/Button';
import { Card } from '../components/shared/Card';
import { MetricCard } from '../components/shared/MetricCard';
import { HealthScoreDial } from '../components/shared/HealthScoreDial';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';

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
      {/* Top Welcome / Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            AI Engineering Governance Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time static governance, security gating, and reuse enforcement for AI coding agents.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            onClick={onRefresh}
            disabled={loading}
          >
            Run Scan
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Download className="w-4 h-4" />}
            onClick={() => onExport('markdown')}
          >
            Export Audit (.md)
          </Button>
        </div>
      </div>

      {/* Hero Grid: Health Score Dial & Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          title="Repository Health Score"
          subtitle="Calculated compliance and safety index"
          className="flex flex-col items-center justify-center"
          glow={report?.health_score ? report.health_score.score >= 90 : true}
        >
          <HealthScoreDial scoreData={report?.health_score} size={190} />
          <div className="w-full mt-4 pt-4 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
            <span>Deductions: -{100 - (report?.health_score?.score ?? 100)} pts</span>
            <span className="font-semibold text-indigo-400 cursor-pointer hover:underline" onClick={() => onNavigateTab('reporter')}>
              View Full Report &rarr;
            </span>
          </div>
        </Card>

        {/* 4 Metric Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            label="Total Violations"
            value={totalViolations}
            subtext={`${secViolations} Security + ${stdViolations} Standards`}
            icon={<AlertTriangle className="w-5 h-5 text-amber-400" />}
            color={totalViolations === 0 ? 'success' : totalViolations > 5 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="Hardcoded Secrets / Security"
            value={secViolations}
            subtext="Bandit & regex pattern findings"
            icon={<ShieldAlert className="w-5 h-5 text-rose-400" />}
            color={secViolations === 0 ? 'success' : 'danger'}
          />
          <MetricCard
            label="Reusable Components"
            value={registryCount}
            subtext="AST indexed utilities available"
            icon={<Code2 className="w-5 h-5 text-indigo-400" />}
            color="indigo"
          />
          <MetricCard
            label="Files Monitored"
            value={filesScanned}
            subtext="Within workspace boundary"
            icon={<FolderTree className="w-5 h-5 text-cyan-400" />}
            color="default"
          />
        </div>
      </div>

      {/* Severity Breakdown Bar */}
      <Card title="Violation Severity Breakdown">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const).map((sev) => {
            const count = bySeverity[sev] || 0;
            return (
              <div
                key={sev}
                onClick={() => onNavigateTab('violations')}
                className="cursor-pointer p-4 rounded-xl border border-slate-800/80 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-800/40 transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <Badge severity={sev}>{sev}</Badge>
                </div>
                <div className="text-2xl font-bold text-white mt-2">{count}</div>
                <div className="text-xs text-slate-500 mt-0.5">Detected findings</div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Immediate Attention List */}
      <Card
        title="Immediate Attention: Critical & High Findings"
        subtitle="Violations requiring prompt remediation"
        action={
          <Button variant="ghost" size="sm" onClick={() => onNavigateTab('violations')}>
            View All ({totalViolations}) &rarr;
          </Button>
        }
      >
        {criticalAndHigh.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
              <FileCheck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-semibold text-slate-200">No Critical or High Violations!</h4>
            <p className="text-sm text-slate-400 max-w-sm mt-1">
              Your codebase adheres to all strict safety rules and contains zero detected secrets.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/60">
                <tr>
                  <th className="py-3 px-4">Rule</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Message</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {criticalAndHigh.slice(0, 5).map((v, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-indigo-400">{v.rule_id}</td>
                    <td className="py-3 px-4">
                      <Badge severity={v.severity}>{v.severity}</Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-400 truncate max-w-xs">
                      {v.file_path}:{v.line_number || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-200">{v.message}</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Eye className="w-3.5 h-3.5" />}
                        onClick={() => setSelectedViolation(v)}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Snippet Review Modal */}
      {selectedViolation && (
        <Modal
          isOpen={!!selectedViolation}
          onClose={() => setSelectedViolation(null)}
          title={
            <div className="flex items-center gap-2">
              <Badge severity={selectedViolation.severity}>{selectedViolation.severity}</Badge>
              <span className="font-mono text-sm text-indigo-300">[{selectedViolation.rule_id}]</span>
              <span>Violation Detail</span>
            </div>
          }
        >
          <div className="space-y-4 text-sm text-slate-300">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase">Description</label>
              <p className="text-white text-base font-medium mt-0.5">{selectedViolation.message}</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase">Location</label>
              <p className="font-mono text-xs text-indigo-300 mt-0.5 bg-slate-900 p-2 rounded-lg border border-slate-800">
                {selectedViolation.file_path} {selectedViolation.line_number ? `(Line ${selectedViolation.line_number})` : ''}
              </p>
            </div>

            {selectedViolation.snippet && (
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">Code Snippet</label>
                <pre className="mt-1 p-3 bg-slate-950 rounded-lg text-rose-300 font-mono text-xs border border-rose-900/30 overflow-x-auto">
                  {selectedViolation.snippet}
                </pre>
              </div>
            )}

            {selectedViolation.recommendation && (
              <div>
                <label className="text-xs font-semibold text-emerald-400 uppercase">Recommended Fix</label>
                <p className="text-slate-200 mt-0.5 bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-lg">
                  {selectedViolation.recommendation}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setSelectedViolation(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
