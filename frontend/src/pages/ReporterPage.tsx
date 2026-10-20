import React, { useState } from 'react';
import { Download, Check, Copy } from 'lucide-react';
import { ComplianceReport } from '../types/api';
import { api } from '../lib/api/client';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';

export interface ReporterPageProps {
  report: ComplianceReport | null;
}

export const ReporterPage: React.FC<ReporterPageProps> = ({ report }) => {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleDownload = async (format: 'markdown' | 'html' | 'json') => {
    setDownloading(format);
    try {
      const content = await api.exportReport('.', format);
      const extensions = { markdown: 'md', html: 'html', json: 'json' };
      const mimeTypes = {
        markdown: 'text/markdown;charset=utf-8',
        html: 'text/html;charset=utf-8',
        json: 'application/json;charset=utf-8',
      };

      const blob = new Blob([content], { type: mimeTypes[format] });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `devsentinel-compliance-report.${extensions[format]}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Download failed', err);
    } finally {
      setDownloading(null);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const md = await api.exportReport('.', 'markdown');
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  const score = report?.health_score;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            Compliance & Audit Reporter
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Export authoritative compliance documentation for PR reviews, automated CI gates, and engineering audits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            onClick={handleCopyMarkdown}
          >
            {copied ? 'Copied MD' : 'Copy Markdown'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="w-4 h-4" />}
            onClick={() => handleDownload('html')}
            loading={downloading === 'html'}
          >
            Download HTML
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Download className="w-4 h-4" />}
            onClick={() => handleDownload('markdown')}
            loading={downloading === 'markdown'}
          >
            Download Markdown
          </Button>
        </div>
      </div>

      {/* Audit Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Health Score</span>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-2 flex items-baseline gap-2">
            <span>{score?.score ?? 100}</span>
            <span className="text-sm font-normal text-slate-400 font-sans">/ 100</span>
          </div>
          <p className="text-xs text-indigo-700 mt-1 font-bold">Grade: {score?.grade ?? 'A+'}</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Total Findings</span>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-2">
            {report?.total_violations ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">Across entire codebase</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Security Secrets</span>
          <div className="text-3xl font-extrabold text-rose-600 font-mono mt-2">
            {report?.security_violations_count ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">Bandit & regex pattern flags</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Standards Compliance</span>
          <div className="text-3xl font-extrabold text-amber-600 font-mono mt-2">
            {report?.standards_violations_count ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">AST policy evaluation issues</p>
        </div>
      </div>

      {/* Detailed Audit Table Preview */}
      <Card
        title="Audited Findings Summary"
        subtitle={`Workspace: ${report?.workspace_path || '.'}`}
      >
        {(!report?.violations || report.violations.length === 0) ? (
          <div className="text-center py-12">
            <p className="text-emerald-700 font-bold text-base">🎉 100% Compliant</p>
            <p className="text-xs text-slate-500 mt-1 font-medium">No violations detected across the scanned workspace.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="text-xs uppercase bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Rule ID</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Message</th>
                  <th className="py-3 px-4">Recommended Remediation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.violations.map((v, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-xs">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono text-xs font-bold text-indigo-600">{v.rule_id}</td>
                    <td className="py-3 px-4">
                      <Badge severity={v.severity}>{v.severity}</Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 font-medium">
                      {v.file_path}:{v.line_number || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-medium">{v.message}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs font-medium">{v.recommendation || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
