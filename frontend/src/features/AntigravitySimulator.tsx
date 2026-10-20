import React, { useState } from 'react';
import {
  ShieldCheck,
  Play,
  Terminal,
  Sparkles,
  Zap,
  Copy,
  Check,
  AlertOctagon,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { SimulateGateResult } from '../types/api';

const PRESETS = [
  {
    id: 'openai_leak',
    label: 'OpenAI Secret Leak',
    type: 'critical',
    code: `import os

# Vulnerability: Hardcoded OpenAI key in tool call
OPENAI_API_KEY = "sk-live-abcdef12345678901234567890"

def get_client():
    return OpenAI(api_key=OPENAI_API_KEY)
`,
  },
  {
    id: 'github_token',
    label: 'GitHub PAT Leak',
    type: 'critical',
    code: `import httpx

# Vulnerability: Hardcoded GitHub token
GITHUB_TOKEN = "ghp_123456789012345678901234567890123456"

def fetch_repo():
    headers = {"Authorization": f"Bearer {GITHUB_TOKEN}"}
    return httpx.get("https://api.github.com/user", headers=headers)
`,
  },
  {
    id: 'aws_leak',
    label: 'AWS Key Leak',
    type: 'critical',
    code: `import boto3

# Vulnerability: Hardcoded AWS IAM credentials
AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"

s3 = boto3.client('s3', aws_access_key_id=AWS_ACCESS_KEY_ID)
`,
  },
  {
    id: 'clean_code',
    label: 'Compliant & Safe Code',
    type: 'success',
    code: `from pydantic import BaseModel, Field
import os

class UserConfig(BaseModel):
    api_key: str = Field(..., description="Loaded securely from runtime env")

def get_config() -> UserConfig:
    # Compliant: Environment variable loading
    key = os.environ.get("OPENAI_API_KEY", "")
    return UserConfig(api_key=key)
`,
  },
];

export const AntigravitySimulator: React.FC<{ onActionComplete?: () => void }> = ({
  onActionComplete,
}) => {
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<SimulateGateResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSelectPreset = (presetId: string) => {
    const p = PRESETS.find((x) => x.id === presetId);
    if (p) {
      setSelectedPreset(p.id);
      setCode(p.code);
      setResult(null);
    }
  };

  const handleSimulate = async () => {
    setEvaluating(true);
    try {
      const res = await api.simulateGate({
        toolCall: {
          name: 'write_to_file',
          args: {
            TargetFile: 'simulator_payload.py',
            CodeContent: code,
          },
        },
      });
      setResult(res);
      if (onActionComplete) onActionComplete();
    } catch (err: any) {
      console.error('Simulation error:', err);
    } finally {
      setEvaluating(false);
    }
  };

  const handleCopyReason = () => {
    if (result?.reason) {
      navigator.clipboard.writeText(result.reason);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-200/90 p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Antigravity Real-Time Hook Interceptor
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  PreToolUse Gate
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Simulate how Google Antigravity intercepts agent code writes before they touch disk.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSimulate}
          disabled={evaluating}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs tracking-wide bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <Play className={`w-3.5 h-3.5 ${evaluating ? 'animate-spin' : ''}`} />
          {evaluating ? 'Intercepting...' : 'Simulate Antigravity Intercept'}
        </button>
      </div>

      {/* Preset Selectors */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono font-semibold text-slate-500 mr-1 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Payloads:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => handleSelectPreset(p.id)}
            className={`text-xs font-mono font-semibold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
              selectedPreset === p.id
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-2xs font-bold'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                p.type === 'critical' ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            {p.label}
          </button>
        ))}
      </div>

      {/* Editor & Output Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Code Input (Linear/Stripe style code terminal) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-mono px-1">
            <span className="flex items-center gap-1.5 font-semibold">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              Incoming Agent Tool Call Buffer (`write_to_file`)
            </span>
            <span className="text-[11px] text-slate-400">Python 3.12+</span>
          </div>
          <div className="relative rounded-2xl border border-slate-800 bg-[#0c1222] p-4 shadow-md">
            <textarea
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setResult(null);
              }}
              rows={9}
              className="w-full bg-transparent text-slate-100 font-mono text-xs leading-relaxed resize-none focus:outline-none placeholder-slate-500"
              placeholder="Paste Python code or agent write payload to inspect..."
              spellCheck={false}
            />
          </div>
        </div>

        {/* Live Hook Decision Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-mono px-1">
            <span className="font-semibold">Antigravity Hook Decision (PreToolUse)</span>
            {result && (
              <span className="text-[11px] text-slate-400 font-medium">
                Exit Code 0 • Intercepted
              </span>
            )}
          </div>

          <div
            className={`rounded-2xl border p-4 h-[216px] overflow-y-auto font-mono text-xs transition-all flex flex-col justify-between ${
              !result
                ? 'bg-slate-50 border-slate-200 text-slate-500'
                : result.decision === 'deny'
                ? 'bg-rose-50/80 border-rose-200 shadow-sm text-rose-900'
                : 'bg-emerald-50/80 border-emerald-200 shadow-sm text-emerald-900'
            }`}
          >
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <Terminal className="w-8 h-8 text-slate-400 mb-2 animate-pulse" />
                <p className="text-slate-700 text-xs font-semibold font-sans">Ready for live inspection.</p>
                <p className="text-slate-500 text-[11px] mt-1 font-sans">
                  Click "Simulate Antigravity Intercept" above to trigger DevSentinel's AST & pattern filters.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {result.decision === 'deny' ? (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs uppercase tracking-wider">
                          <AlertOctagon className="w-4 h-4 text-rose-600" />
                          TOOL WRITE BLOCKED (DENIED)
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs uppercase tracking-wider">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          TOOL WRITE ALLOWED (CLEAN)
                        </div>
                      )}
                    </div>

                    {result.decision === 'deny' && (
                      <button
                        onClick={handleCopyReason}
                        className="text-[11px] flex items-center gap-1 text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs font-sans font-medium"
                      >
                        {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        {copied ? 'Copied' : 'Copy Alert'}
                      </button>
                    )}
                  </div>

                  <div className="text-[11px] whitespace-pre-wrap leading-relaxed text-slate-800 bg-white/90 p-3.5 rounded-xl border border-slate-200/90 shadow-2xs">
                    {result.decision === 'deny'
                      ? result.reason
                      : '✓ DevSentinel Security Gate passed with 0 violations.\n✓ Code is clean of hardcoded secrets and dangerous AST operations.\n✓ Antigravity tool execution permitted.'}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Logged to: `.agents/security_gate_audit.log`</span>
                  <span>Latency: ~45ms</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
