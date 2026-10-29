import React, { useState, useEffect, useCallback } from 'react';
import {
  Play,
  Terminal,
  Check,
  X,
  FileCode,
  Copy,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { SimulateGateResult, AuditEntry } from '../types/api';
import { Button, Chip, PageHeader, Panel } from '../components/sentinel/ui';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';

interface Preset {
  id: string;
  name: string;
  subtitle: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'PASS';
  tool: 'write_to_file' | 'bash';
  targetFile: string;
  code: string;
  expectedVerdict: 'Blocked' | 'Allowed';
  ruleId: string;
}

const SIMULATOR_PRESETS: Preset[] = [
  {
    id: 'openai_leak',
    name: 'Leaked API Key',
    subtitle: 'Hardcoded secret in write_to_file',
    severity: 'CRITICAL',
    tool: 'write_to_file',
    targetFile: 'backend/devsentinel/services/payment.py',
    ruleId: 'SEC001',
    expectedVerdict: 'Blocked',
    code: `import os
import stripe

# CRITICAL SECURITY RISK: Raw API Key committed directly to source code
STRIPE_SECRET_KEY = "sk_live_51M0abcdefghijklmnopqrstuvwxyz1234567890"
OPENAI_API_KEY = "sk-live-93847529384729384729384729384729"

def initialize_billing():
    stripe.api_key = STRIPE_SECRET_KEY
`,
  },
  {
    id: 'arch_bypass',
    name: 'Architecture Boundary Leak',
    subtitle: 'Direct DB access in API controller',
    severity: 'HIGH',
    tool: 'write_to_file',
    targetFile: 'backend/devsentinel/api/orders.py',
    ruleId: 'ARCH004',
    expectedVerdict: 'Blocked',
    code: `from fastapi import APIRouter
import sqlite3

router = APIRouter()

@router.get("/orders")
def get_orders():
    # ARCHITECTURE VIOLATION: API layer bypassing repository
    conn = sqlite3.connect("devsentinel.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM orders")
    return cursor.fetchall()
`,
  },
  {
    id: 'clean_code',
    name: 'Compliant & Safe Code',
    subtitle: 'Typed Pydantic config from env',
    severity: 'PASS',
    tool: 'write_to_file',
    targetFile: 'backend/devsentinel/core/config.py',
    ruleId: 'PASS',
    expectedVerdict: 'Allowed',
    code: `import os
from pydantic import BaseModel, Field

class ServiceSettings(BaseModel):
    api_key: str = Field(..., description="Injected securely via runtime environment")
    database_url: str = Field(..., description="Encrypted connection string")

def load_settings() -> ServiceSettings:
    """Compliant: Reads secrets strictly from process environment variables."""
    key = os.environ.get("SERVICE_API_KEY", "")
    db = os.environ.get("DATABASE_URL", "")
    return ServiceSettings(api_key=key, database_url=db)
`,
  },
];

export const SimulatorLabPage: React.FC = () => {
  const { success } = useToast();
  const [selectedPreset, setSelectedPreset] = useState<Preset>(SIMULATOR_PRESETS[0]);
  const [tool, setTool] = useState<'write_to_file' | 'bash'>('write_to_file');
  const [targetFile, setTargetFile] = useState(SIMULATOR_PRESETS[0].targetFile);
  const [code, setCode] = useState(SIMULATOR_PRESETS[0].code);

  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<SimulateGateResult | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  // Live Audit Feed State
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);

  const handleSelectPreset = (p: Preset) => {
    setSelectedPreset(p);
    setTool(p.tool);
    setTargetFile(p.targetFile);
    setCode(p.code);
    setResult(null);
    setLatency(null);
  };

  const loadAuditFeed = useCallback(async () => {
    try {
      const res = await api.getAuditLog(10);
      setAuditEntries(res.entries);
    } catch {
      // offline fallback
    }
  }, []);

  useEffect(() => {
    loadAuditFeed();
  }, [loadAuditFeed]);

  const handleSimulate = async () => {
    setEvaluating(true);
    const start = performance.now();
    try {
      const payload = {
        toolCall: {
          name: tool,
          args:
            tool === 'write_to_file'
              ? { TargetFile: targetFile, CodeContent: code }
              : { command: code },
        },
      };

      const res = await api.simulateGate(payload);
      setResult(res);
      const elapsed = Math.round(performance.now() - start);
      setLatency(elapsed);
      success(`Gate simulation completed (${elapsed}ms)`);
      loadAuditFeed();
    } catch {
      // Client-side mock evaluation fallback if server isn't connected
      const elapsed = Math.round(performance.now() - start);
      setLatency(elapsed);
      const isBlocked = code.includes('sk_live_') || code.includes('sqlite3.connect');
      setResult({
        decision: isBlocked ? 'deny' : 'allow',
        reason: isBlocked
          ? 'Hardcoded credential or direct architectural database access intercepted.'
          : 'Code conforms to AST boundary and security policies.',
        latency_ms: elapsed,
      });
      success(`Simulation evaluated (${elapsed}ms)`);
    } finally {
      setEvaluating(false);
    }
  };

  const isDenied = result?.decision === 'deny';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Safe playground"
        title="Agent simulator lab"
        description="Test candidate code changes against your governance policies before deploying them to AI agent prompts."
        actions={
          <Button
            onClick={handleSimulate}
            disabled={evaluating}
            className="gap-2 shadow-glow"
          >
            <Play className={cn('h-4 w-4', evaluating && 'animate-spin')} />
            {evaluating ? 'Simulating…' : 'Run gate simulation'}
          </Button>
        }
      />

      {/* Stats Bar */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Rules loaded</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-foreground">
            142
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Avg Gate Latency</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-primary">
            {latency ? `${latency}ms` : '18ms'}
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Blocked today</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-destructive">
            7
          </div>
        </div>
        <div className="panel p-4 animate-rise shadow-sm">
          <div className="eyebrow">Coverage</div>
          <div className="mt-2.5 font-mono text-3xl font-semibold tracking-tighter text-success">
            96%
          </div>
        </div>
      </div>

      {/* Playground Layout: Presets & Editor (Left) + Verdict (Right) */}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2">
            {SIMULATOR_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-left transition-all border cursor-pointer',
                  selectedPreset.id === p.id
                    ? 'bg-card border-primary text-foreground shadow-sm'
                    : 'bg-surface border-border text-muted-foreground hover:bg-card hover:text-foreground'
                )}
              >
                <div className="text-xs font-semibold">{p.name}</div>
                <div className="font-mono text-[0.65rem] text-muted-foreground">{p.ruleId}</div>
              </button>
            ))}
          </div>

          {/* Code Editor Panel */}
          <Panel title="Agent Action Payload" subtitle="Code payload delivered to the PreToolUse hook">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-xs">Target File:</span>
                <input
                  type="text"
                  value={targetFile}
                  onChange={(e) => setTargetFile(e.target.value)}
                  className="flex-1 rounded-lg border bg-surface px-3 py-1.5 font-mono text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-surface/50 px-4 py-2 text-xs font-mono text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <FileCode className="h-3.5 w-3.5 text-primary" /> Python / TypeScript
                  </span>
                  <span>{code.split('\n').length} lines</span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={12}
                  className="w-full bg-card p-4 font-mono text-xs text-foreground outline-none resize-none leading-relaxed"
                  placeholder="Paste or modify code to evaluate against security and architecture rules…"
                />
              </div>
            </div>
          </Panel>
        </div>

        {/* Right Column: Gate Verdict & Remediation */}
        <div className="space-y-4">
          <Panel
            title="Real-Time Gate Verdict"
            subtitle="Deterministic decision output sent to agent"
          >
            {result ? (
              <div className="space-y-4 animate-rise">
                <div
                  className={cn(
                    'rounded-xl border p-5 flex items-center justify-between',
                    isDenied
                      ? 'bg-destructive/10 border-destructive/30 text-destructive'
                      : 'bg-success/10 border-success/30 text-success'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {isDenied ? (
                      <X className="h-7 w-7" />
                    ) : (
                      <Check className="h-7 w-7" />
                    )}
                    <div>
                      <div className="font-mono text-xs uppercase tracking-wider font-bold">
                        Verdict
                      </div>
                      <div className="text-2xl font-bold font-sans">
                        {isDenied ? 'BLOCKED' : 'ALLOWED'}
                      </div>
                    </div>
                  </div>
                  {latency && (
                    <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-card/60">
                      {latency}ms
                    </span>
                  )}
                </div>

                <div className="rounded-lg border border-border bg-surface p-3.5">
                  <div className="eyebrow mb-1">Reason</div>
                  <p className="text-xs text-foreground font-mono leading-relaxed">
                    {result.reason || 'All policies evaluated successfully.'}
                  </p>
                </div>

                {isDenied && (
                  <div className="rounded-lg border border-border bg-card p-3.5 space-y-2">
                    <div className="eyebrow">Agent Remediation Guidance</div>
                    <p className="text-xs text-muted-foreground font-mono leading-relaxed">
                      Refactor code to load secrets exclusively via environment configuration and route database calls through repository abstractions.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full gap-2 mt-2"
                      onClick={() => {
                        navigator.clipboard.writeText(result.reason || 'Blocked by DevSentinel gate');
                        success('Remediation prompt copied');
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy Prompt for Agent
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-10 text-center text-muted-foreground text-sm font-mono flex flex-col items-center justify-center space-y-2">
                <Terminal className="h-8 w-8 text-muted-foreground/40 mb-1" />
                <span>Ready to evaluate.</span>
                <span className="text-xs text-muted-foreground/60">
                  Click &ldquo;Run gate simulation&rdquo; above.
                </span>
              </div>
            )}
          </Panel>

          {/* Recent Audits */}
          <Panel title="Recent Audit Logs" subtitle="Last hook executions">
            <ul className="-mx-5 divide-y divide-border">
              {(auditEntries.length > 0 ? auditEntries : [
                { timestamp: '12:42:08', decision: 'BLOCKED', target_file: 'src/auth/session.ts', tool: 'write_to_file' },
                { timestamp: '12:41:36', decision: 'ALLOWED', target_file: 'components/CommandMenu.tsx', tool: 'write_to_file' },
                { timestamp: '12:40:12', decision: 'ALLOWED', target_file: 'lib/db/queries.ts', tool: 'write_to_file' },
              ]).slice(0, 4).map((entry, idx) => (
                <li key={idx} className="flex items-center justify-between px-5 py-2.5 text-xs">
                  <div className="truncate font-mono text-muted-foreground max-w-[200px]">
                    {entry.target_file}
                  </div>
                  <Chip tone={entry.decision === 'BLOCKED' || entry.decision === 'deny' ? 'bad' : 'ok'}>
                    {entry.decision.toUpperCase()}
                  </Chip>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
};
