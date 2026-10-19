import React, { useState, useMemo } from 'react';
import { Search, Eye } from 'lucide-react';
import { Severity, Violation } from '../types/api';
import { Badge } from '../components/shared/Badge';
import { Button } from '../components/shared/Button';
import { Card } from '../components/shared/Card';
import { Modal } from '../components/shared/Modal';

export interface ViolationsPageProps {
  violations: Violation[];
  loading: boolean;
  onRefresh: () => void;
}

export const ViolationsPage: React.FC<ViolationsPageProps> = ({
  violations,
  loading,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<Severity | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'SECURITY' | 'STANDARDS'>('ALL');
  const [activeModalViolation, setActiveModalViolation] = useState<Violation | null>(null);

  const filteredViolations = useMemo(() => {
    return violations.filter((v) => {
      // Severity filter
      if (selectedSeverity !== 'ALL' && v.severity !== selectedSeverity) {
        return false;
      }
      // Category filter
      if (selectedCategory === 'SECURITY') {
        const isSecurity = v.rule_id.startsWith('SEC') || v.rule_id.startsWith('B');
        if (!isSecurity) return false;
      } else if (selectedCategory === 'STANDARDS') {
        const isStandards = v.rule_id.startsWith('STD');
        if (!isStandards) return false;
      }
      // Search term
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesRule = v.rule_id.toLowerCase().includes(query);
        const matchesMsg = v.message.toLowerCase().includes(query);
        const matchesFile = v.file_path.toLowerCase().includes(query);
        return matchesRule || matchesMsg || matchesFile;
      }
      return true;
    });
  }, [violations, selectedSeverity, selectedCategory, search]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Violations Explorer</h1>
          <p className="text-sm text-slate-400 mt-1">
            Filter, inspect, and remediate security and engineering policy findings.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onRefresh} loading={loading}>
            Re-scan Workspace
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by rule, message, or file path..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2">
            {(['ALL', 'SECURITY', 'STANDARDS'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Severity Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <span className="text-xs font-medium text-slate-400 mr-1">Severity:</span>
          {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const).map((sev) => {
            const isSelected = selectedSeverity === sev;
            return (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`text-xs font-semibold px-3 py-1 rounded-md border transition-all ${
                  isSelected
                    ? 'bg-slate-700 border-slate-500 text-white ring-1 ring-slate-400'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {sev}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-slate-500">
            Showing {filteredViolations.length} of {violations.length} violations
          </span>
        </div>
      </Card>

      {/* Violations Table */}
      <Card>
        {filteredViolations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-300 font-medium">No violations matched your search criteria.</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing filters or search queries.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/60">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Rule</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Message</th>
                  <th className="py-3 px-4">Recommendation</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredViolations.map((v, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 text-slate-500 text-xs">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono text-xs text-indigo-400">{v.rule_id}</td>
                    <td className="py-3 px-4">
                      <Badge severity={v.severity}>{v.severity}</Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-400 max-w-xs truncate">
                      {v.file_path}:{v.line_number || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-200">{v.message}</td>
                    <td className="py-3 px-4 text-slate-400 text-xs max-w-sm truncate">
                      {v.recommendation || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Eye className="w-3.5 h-3.5" />}
                        onClick={() => setActiveModalViolation(v)}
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

      {/* Detailed Inspection Modal */}
      {activeModalViolation && (
        <Modal
          isOpen={!!activeModalViolation}
          onClose={() => setActiveModalViolation(null)}
          title={
            <div className="flex items-center gap-2">
              <Badge severity={activeModalViolation.severity}>{activeModalViolation.severity}</Badge>
              <span className="font-mono text-sm text-indigo-300">[{activeModalViolation.rule_id}]</span>
              <span>Violation Inspector</span>
            </div>
          }
        >
          <div className="space-y-4 text-sm text-slate-300">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase">Violation Message</label>
              <p className="text-white text-base font-semibold mt-0.5">{activeModalViolation.message}</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase">Source File</label>
              <p className="font-mono text-xs text-indigo-300 mt-0.5 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                {activeModalViolation.file_path} {activeModalViolation.line_number ? `(Line ${activeModalViolation.line_number})` : ''}
              </p>
            </div>

            {activeModalViolation.snippet && (
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">Offending Snippet</label>
                <pre className="mt-1 p-3 bg-slate-950 rounded-lg text-rose-300 font-mono text-xs border border-rose-900/30 overflow-x-auto">
                  {activeModalViolation.snippet}
                </pre>
              </div>
            )}

            {activeModalViolation.recommendation && (
              <div>
                <label className="text-xs font-semibold text-emerald-400 uppercase">Remediation Guidance</label>
                <div className="text-slate-200 mt-1 bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-lg text-sm">
                  {activeModalViolation.recommendation}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setActiveModalViolation(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
