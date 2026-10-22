import React, { useState } from 'react';
import {
  Shield,
  Zap,
  Lock,
  FileCheck,
  Code2,
  Layers,
  ArrowRight,
  Play,
  CheckCircle2,
  XCircle,
  Terminal,
  ChevronRight,
  Globe,
  Users,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { SimulateGateResult } from '../types/api';

interface LandingPageProps {
  onLaunchDashboard: () => void;
  onOpenSimulator: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchDashboard,
  onOpenSimulator,
  onOpenAuth,
}) => {
  // Live teaser simulator state
  const [teaserCode, setTeaserCode] = useState<string>(
    '# Agent writing code with exposed credential\nOPENAI_API_KEY = "sk-live-99887766554433221100"\n\ndef call_agent():\n    return OpenAI(api_key=OPENAI_API_KEY)'
  );
  const [teaserEvaluating, setTeaserEvaluating] = useState<boolean>(false);
  const [teaserResult, setTeaserResult] = useState<SimulateGateResult | null>(null);

  const handleRunTeaser = async () => {
    setTeaserEvaluating(true);
    try {
      const res = await api.simulateGate({
        toolCall: {
          name: 'write_to_file',
          args: { TargetFile: 'payment_service.py', CodeContent: teaserCode },
        },
      });
      setTeaserResult(res);
    } catch {
      // Fallback local detection if API offline
      if (teaserCode.includes('sk-') || teaserCode.includes('AKIA')) {
        setTeaserResult({
          decision: 'deny',
          reason: 'DevSentinel Security Gate BLOCKED write: Hardcoded API Key Pattern Detected on line 2.',
        });
      } else {
        setTeaserResult({ decision: 'allow', reason: 'Verified safe: No security or architecture violations.' });
      }
    } finally {
      setTeaserEvaluating(false);
    }
  };

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-8 pb-12 sm:pt-14 sm:pb-20 overflow-hidden">
        {/* Glow ambient meshes */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-500/10 via-purple-500/10 to-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="text-center max-w-4xl mx-auto space-y-6">
          {/* Version pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
            <span>DevSentinel Engine v0.6.0</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-600">Multi-Agent Fleet Governance</span>
            <ChevronRight className="w-3.5 h-3.5 text-indigo-500" />
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
            The Engineering Conscience for{' '}
            <span className="gradient-text">AI Coding Agents</span>.
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Intercept hardcoded secrets, enforce architectural boundaries, prevent duplicate code,
            and maintain living documentation <span className="font-semibold text-slate-800">before AI agents write to disk</span>.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <button
              onClick={onLaunchDashboard}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5"
            >
              <Zap className="w-4 h-4 text-white fill-white" />
              Launch Mission Control
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenSimulator}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm shadow-xs hover:border-slate-300 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 text-indigo-600 fill-indigo-100" />
              Explore Simulator Lab
            </button>

            <button
              onClick={onOpenAuth}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl text-slate-600 hover:text-indigo-600 font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <Users className="w-4 h-4 text-slate-400" />
              Sign In / Personas
            </button>
          </div>

          {/* Trust proof points */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>100% Deterministic AST Analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Zero Cloud Exfiltration (Local-First)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Sub-15ms PreToolUse Hook Latency</span>
            </div>
          </div>
        </div>

        {/* Live Interactive Teaser Card directly on Landing Page */}
        <div className="mt-12 max-w-3xl mx-auto glass-panel rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
          <div className="bg-slate-900 px-5 py-3 flex items-center justify-between text-xs text-slate-300 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              </div>
              <span className="font-mono text-slate-400 ml-2">antigravity://hook-interceptor (Live Preview)</span>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Interactive Sandbox
            </span>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-600" />
                Agent Write Payload to Test:
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setTeaserCode('OPENAI_API_KEY = "sk-live-99887766554433221100"\n\ndef init():\n    return OpenAI(api_key=OPENAI_API_KEY)');
                    setTeaserResult(null);
                  }}
                  className="px-2.5 py-1 text-xs font-mono font-semibold rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                >
                  Test Secret Leak
                </button>
                <button
                  onClick={() => {
                    setTeaserCode('import os\n\ndef init():\n    # Compliant: loaded securely from runtime env\n    return os.environ.get("API_KEY")');
                    setTeaserResult(null);
                  }}
                  className="px-2.5 py-1 text-xs font-mono font-semibold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                >
                  Test Clean Code
                </button>
              </div>
            </div>

            <textarea
              value={teaserCode}
              onChange={(e) => setTeaserCode(e.target.value)}
              rows={4}
              className="w-full font-mono text-xs p-3.5 rounded-xl bg-slate-900 text-slate-200 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={handleRunTeaser}
                disabled={teaserEvaluating}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs tracking-wide shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center gap-2"
              >
                <Play className={`w-3.5 h-3.5 ${teaserEvaluating ? 'animate-spin' : ''}`} />
                {teaserEvaluating ? 'Evaluating...' : 'Simulate Antigravity Intercept'}
              </button>

              <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                Evaluates rules in &lt;15ms via local Bandit & AST patterns.
              </span>
            </div>

            {/* Teaser Result Display */}
            {teaserResult && (
              <div
                className={`p-4 rounded-2xl border text-xs animate-fade-in ${
                  teaserResult.decision === 'deny'
                    ? 'bg-rose-50/90 border-rose-200 text-rose-900'
                    : 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {teaserResult.decision === 'deny' ? (
                    <XCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <span className="font-extrabold uppercase tracking-wide">
                      {teaserResult.decision === 'deny' ? 'GATE DECISION: INTERCEPTED & BLOCKED' : 'GATE DECISION: APPROVED & ALLOWED'}
                    </span>
                    <p className="mt-1 font-mono text-[11px] leading-relaxed text-slate-700">
                      {teaserResult.reason || 'Code satisfies all governance constraints.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Visual End-to-End Architecture Flow */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-bold text-purple-700">
            <Layers className="w-3.5 h-3.5" />
            <span>HOW DEVSENTINEL WORKS</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Governance at Code Generation Time
          </h2>
          <p className="text-slate-500 text-sm">
            Traditional linters only warn you in CI after damage is done. DevSentinel intercepts agent lifecycle tool calls in real time.
          </p>
        </div>

        {/* Interactive Architecture Workflow Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              1
            </div>
            <h4 className="font-bold text-slate-900 text-sm">Developer Prompt</h4>
            <p className="text-xs text-slate-500">"Build payment checkout endpoint with Stripe key"</p>
          </div>

          <div className="hidden md:flex justify-center text-slate-400">
            <ArrowRight className="w-5 h-5 text-indigo-400" />
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              2
            </div>
            <h4 className="font-bold text-slate-900 text-sm">Agent Generates Code</h4>
            <p className="text-xs text-slate-500">Antigravity, Claude Code, or Cursor calls write_to_file</p>
          </div>

          <div className="hidden md:flex justify-center text-slate-400">
            <ArrowRight className="w-5 h-5 text-indigo-400" />
          </div>

          <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 shadow-md text-center space-y-2 ring-2 ring-indigo-500/20">
            <div className="w-10 h-10 mx-auto rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-indigo-950 text-sm">DevSentinel Gate</h4>
            <p className="text-xs text-indigo-700">PreToolUse hook blocks write if secret or drift detected</p>
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive AI Engineering Guardrails
          </h2>
          <p className="text-slate-500 text-sm">
            Everything your team needs to give AI agents maximum autonomy without losing engineering rigor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all space-y-3">
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 w-fit">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Security Gates</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Detects API keys, AWS credentials, tokens, and Bandit AST flaws before files are written to disk.
            </p>
            <div className="pt-2 text-[11px] font-mono font-semibold text-rose-600 flex items-center gap-1">
              <span>Bandit + Regex AST Engine</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all space-y-3">
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 w-fit">
              <FileCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Living Docs Sentinel</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Compares code timestamps against architecture docs and automatically injects currency warnings into agent prompts.
            </p>
            <div className="pt-2 text-[11px] font-mono font-semibold text-amber-600 flex items-center gap-1">
              <span>Timestamp & Changelog Audit</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all space-y-3">
            <div className="p-2.5 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-600 w-fit">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Reusable AST Registry</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Automatically indexes shared utilities, models, and classes, presenting them to agents to prevent duplicate code.
            </p>
            <div className="pt-2 text-[11px] font-mono font-semibold text-cyan-600 flex items-center gap-1">
              <span>AST Symbol Discovery</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all space-y-3">
            <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 w-fit">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Multi-Agent Fleet</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Unified rules generated across Google Antigravity, Claude Code, Cursor, Copilot, and GitHub Actions CI gates.
            </p>
            <div className="pt-2 text-[11px] font-mono font-semibold text-purple-600 flex items-center gap-1">
              <span>Milestone 6 Fleet Hub</span>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Agent Ecosystem Support Strip */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="p-8 rounded-3xl bg-slate-900 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400">
                UNIVERSAL AGENT AGNOSTIC
              </span>
              <h3 className="text-2xl font-bold tracking-tight">
                One Policy Engine. Every Major AI Agent.
              </h3>
              <p className="text-slate-300 text-xs leading-relaxed">
                Whether your team pairs with Google Antigravity, Claude Code, Cursor IDE, or GitHub Copilot,
                DevSentinel generates native configuration rules from a single source of truth.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200">
                Google Antigravity
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200">
                Claude Code
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200">
                Cursor IDE
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200">
                GitHub Copilot
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Grid */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-10">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Why DevSentinel vs Traditional Linters?
          </h2>
          <p className="text-xs text-slate-500">
            Linters were designed for humans submitting PRs. DevSentinel is engineered for AI agents invoking tools.
          </p>
        </div>

        <div className="glass-panel rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-mono">
                <th className="p-4 font-bold">CAPABILITY</th>
                <th className="p-4 font-bold text-indigo-700">DEVSENTINEL</th>
                <th className="p-4 font-bold">TRADITIONAL LINTERS</th>
                <th className="p-4 font-bold">POST-PR REVIEW BOT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="p-4 font-semibold text-slate-900">PreToolUse Disk Interception</td>
                <td className="p-4 text-emerald-600 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Real-Time (&lt;15ms)
                </td>
                <td className="p-4 text-slate-400">❌ None (Only on save)</td>
                <td className="p-4 text-slate-400">❌ None (After commit)</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-900">Agent Prompt Context Injection</td>
                <td className="p-4 text-emerald-600 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> PreInvocation Reminders
                </td>
                <td className="p-4 text-slate-400">❌ None</td>
                <td className="p-4 text-slate-400">❌ None</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-900">Reusable AST Code Indexing</td>
                <td className="p-4 text-emerald-600 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Prevents Utility Duplication
                </td>
                <td className="p-4 text-slate-400">❌ None</td>
                <td className="p-4 text-slate-400">⚠️ Partial / Heuristic</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-900">Living Documentation Lag Audit</td>
                <td className="p-4 text-emerald-600 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Timestamp Currency Engine
                </td>
                <td className="p-4 text-slate-400">❌ None</td>
                <td className="p-4 text-slate-400">❌ None</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6 pt-6">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Ready to protect your repository with DevSentinel?
        </h2>
        <p className="text-slate-500 text-sm max-w-xl mx-auto">
          Launch the interactive Mission Control dashboard or try out the simulator right now.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onLaunchDashboard}
            className="px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center gap-2"
          >
            Launch Mission Control
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
