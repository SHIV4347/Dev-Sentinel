import React, { useState, useEffect } from 'react';
import {
  Shield,
  Zap,
  ArrowRight,
  Terminal,
  Github,
  Check,
  Copy,
  Lock,
  Code2,
  FileCheck,
  Globe,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import {
  VerdictPill,
  LatencyChip,
  CodeBlock,
  PipelineDiagram,
  ThemeToggle,
  DensityToggle,
  MiniGauge,
} from '../components/ui';

interface LandingPageProps {
  onLaunchDashboard: () => void;
  onOpenAuth: () => void;
  onOpenSimulator?: () => void;
  onOpenExtensionDock?: () => void;
}

const HERO_DEMO_CODE = `# AI Agent generating payment handler
import stripe

OPENAI_API_KEY = "sk-live-99887766554433221100"
STRIPE_SECRET = "sk_live_abcdef1234567890abcdef"

def charge_customer(amount: int, customer_id: str):
    stripe.api_key = STRIPE_SECRET
    return stripe.Charge.create(amount=amount, currency="usd")`;

const REMEDIATED_HERO_CODE = `# Remediated with centralized secret configuration
import stripe
from devsentinel.core.config import get_settings

settings = get_settings()

def charge_customer(amount: int, customer_id: str):
    stripe.api_key = settings.stripe_secret_key.get_secret_value()
    return stripe.Charge.create(amount=amount, currency="usd")`;

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchDashboard,
  onOpenAuth,
  onOpenExtensionDock,
}) => {
  const { loginWithDemo, engineOnline } = useAuth();
  const { success } = useToast();

  // Scripted / Live Hero Gate Demo
  const [demoCode, setDemoCode] = useState(HERO_DEMO_CODE);
  const [isRemediated, setIsRemediated] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [heroVerdict, setHeroVerdict] = useState<'blocked' | 'allowed'>('blocked');
  const [heroLatency, setHeroLatency] = useState<number | null>(3.8);
  const [heroRule, setHeroRule] = useState<string>('SEC004');
  const [copiedQuickstart, setCopiedQuickstart] = useState(false);

  // Evaluate code against simulate-gate
  const runEvaluation = async (code: string) => {
    setIsEvaluating(true);
    try {
      const res = await api.simulateGate({
        toolCall: {
          name: 'write_to_file',
          args: { TargetFile: 'backend/services/payment.py', CodeContent: code },
        },
      });
      setHeroVerdict(res.decision === 'deny' ? 'blocked' : 'allowed');
      setHeroLatency(res.latency_ms ?? null);
      setHeroRule(res.decision === 'deny' ? 'SEC004' : 'CLEAN');
    } catch {
      // Deterministic fallback if offline
      if (code.includes('sk-') || code.includes('sk_live')) {
        setHeroVerdict('blocked');
        setHeroRule('SEC004');
      } else {
        setHeroVerdict('allowed');
        setHeroRule('CLEAN');
      }
      setHeroLatency(null); // Omit number if not measured from real backend
    } finally {
      setIsEvaluating(false);
    }
  };

  useEffect(() => {
    runEvaluation(HERO_DEMO_CODE);
  }, []);

  const handleToggleRemediation = () => {
    const nextState = !isRemediated;
    setIsRemediated(nextState);
    const nextCode = nextState ? REMEDIATED_HERO_CODE : HERO_DEMO_CODE;
    setDemoCode(nextCode);
    runEvaluation(nextCode);
  };

  const handlePersonaSelect = async (demoId: string) => {
    await loginWithDemo(demoId);
    onLaunchDashboard();
  };

  const handleCopyQuickstart = () => {
    navigator.clipboard.writeText('pip install devsentinel-cli && devsentinel init');
    setCopiedQuickstart(true);
    success('Quickstart command copied');
    setTimeout(() => setCopiedQuickstart(false), 2000);
  };

  return (
    <div className="space-y-28 pb-20 text-[var(--text-primary)]">
      {/* MINIMAL STICKY HEADER NAV */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl px-4 sm:px-8 py-3.5 flex items-center justify-between"
        style={{
          backgroundColor: 'rgba(8, 11, 17, 0.85)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl border flex items-center justify-center shadow-sm"
            style={{
              backgroundColor: 'var(--brand-subtle)',
              borderColor: 'rgba(99, 102, 241, 0.3)',
              color: 'var(--brand-primary)',
            }}
          >
            <Shield className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm tracking-tight font-mono text-white">DevSentinel</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded border bg-indigo-500/10 border-indigo-500/20 text-indigo-300">
              v0.6.2
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <DensityToggle />
          <ThemeToggle />
          <button
            onClick={onOpenAuth}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-white border border-[var(--border-subtle)] hover:bg-[var(--bg-card)] transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={onLaunchDashboard}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span>Mission Control</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 1. HERO SECTION WITH SCRIPTED GATE DEMO */}
      <section className="max-w-6xl mx-auto px-4 pt-4 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-mono font-semibold bg-[var(--bg-card)] border-[var(--border-subtle)]">
              <span
                className={`w-2 h-2 rounded-full ${
                  engineOnline ? 'bg-[var(--severity-pass)] animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>{engineOnline ? 'Engine Active (:8000)' : 'Standalone Governance Mode'}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Stop bad AI code{' '}
              <span className="text-[var(--brand-primary)] underline decoration-indigo-500/40 decoration-2 underline-offset-4">
                before it is written
              </span>
              .
            </h1>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl font-normal">
              Autonomous coding agents hallucinate duplicate functions, hardcode credentials, and cause architectural drift. DevSentinel intercepts agent tool execution in real-time before bytes touch disk.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => handlePersonaSelect('architect')}
                className="px-6 py-3 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-white font-bold text-xs shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Try Live Demo</span>
              </button>

              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>View on GitHub</span>
              </a>

              {onOpenExtensionDock && (
                <button
                  onClick={onOpenExtensionDock}
                  className="px-4 py-3 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-card)] text-cyan-400 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Extension Dock</span>
                </button>
              )}
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-6 pt-4 text-xs font-mono text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
              <div>Sub-5ms Interception</div>
              <div>•</div>
              <div>Deterministic AST Checks</div>
              <div>•</div>
              <div>Zero Disk Write on Exit 1</div>
            </div>
          </div>

          {/* Right Hero Scripted Gate Demo */}
          <div className="lg:col-span-6">
            <div
              className="rounded-2xl border shadow-2xl overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {/* Terminal Window Header */}
              <div
                className="px-4 py-3 border-b flex items-center justify-between text-xs font-mono"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-semibold text-[var(--text-primary)]">
                    PreToolUse Hook (write_to_file)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <LatencyChip latencyMs={heroLatency} />
                  <VerdictPill verdict={heroVerdict} exitCode={heroVerdict === 'blocked' ? 1 : 0} />
                </div>
              </div>

              {/* Code Editor Body */}
              <div className="p-4 bg-[var(--bg-canvas)]">
                <CodeBlock
                  code={demoCode}
                  filename="backend/services/payment.py"
                  highlightLine={isRemediated ? null : 4}
                />
              </div>

              {/* Intercept Verdict Footer Bar */}
              <div
                className="p-4 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="space-y-0.5">
                  <div className="font-mono font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    {heroVerdict === 'blocked' ? (
                      <>
                        <XCircle className="w-4 h-4 text-[var(--severity-critical)] shrink-0" />
                        <span>Vetoed by Rule {heroRule}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[var(--severity-pass)] shrink-0" />
                        <span>Verified Safe (Clean Configuration)</span>
                      </>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] font-mono">
                    {heroVerdict === 'blocked'
                      ? 'Detected unescaped API secret before disk persistence.'
                      : 'Zero secret exposures, clean AST boundaries.'}
                  </div>
                </div>

                <button
                  onClick={handleToggleRemediation}
                  disabled={isEvaluating}
                  className="px-3.5 py-1.5 rounded-lg border font-semibold text-xs transition-all flex items-center gap-1.5 shrink-0 bg-[var(--bg-card)] border-[var(--border-strong)] hover:border-[var(--brand-primary)] text-[var(--text-primary)]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isRemediated ? 'Show Leaked Secret' : 'Auto-Remediate'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEM STRIP: TWO-LANE TIMELINE */}
      <section className="max-w-5xl mx-auto px-4">
        <div
          className="p-6 sm:p-8 rounded-2xl border space-y-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              Linters run after commit. DevSentinel runs before disk.
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Why post-commit linters fail in autonomous AI agent loops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Lane 1: Traditional Linters */}
            <div
              className="p-4 rounded-xl border space-y-2.5 opacity-70"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="text-xs font-mono font-bold text-red-400 uppercase">
                Traditional CI Linters (Too Late)
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Agent writes code to disk → Git commit triggered → CI pipeline runs minutes later. Credentials have already leaked into git commit history.
              </p>
            </div>

            {/* Lane 2: DevSentinel Runtime Hook */}
            <div
              className="p-4 rounded-xl border space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'rgba(99, 102, 241, 0.4)',
              }}
            >
              <div className="text-xs font-mono font-bold text-[var(--brand-primary)] uppercase flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>DevSentinel PreToolUse Hook</span>
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed font-medium">
                Agent calls write tool → Hook evaluates memory buffer in &lt;5ms → Exit 1 vetoes write before file creation. Zero dirty disk state.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS: 4-STEP PIPELINE */}
      <section className="max-w-5xl mx-auto px-4">
        <PipelineDiagram />
      </section>

      {/* 4. FIVE GUARDRAIL CARDS */}
      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Comprehensive Deterministic Guardrails
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Five synchronized engines protecting your codebase in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            className="p-5 rounded-2xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[var(--text-primary)]">Secret & Credential Leak Gate</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Detects OpenAI, Stripe, AWS, and private SSH keys in write buffers before persistence.
            </p>
            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              Rules: SEC001–SEC004
            </div>
          </div>

          <div
            className="p-5 rounded-2xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[var(--text-primary)]">Path Traversal & Injection</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Enforces safe path resolution and blocks arbitrary command injections via Bandit AST checks.
            </p>
            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              AST Boundary Validation
            </div>
          </div>

          <div
            className="p-5 rounded-2xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[var(--text-primary)]">AST Component Reuse Advisor</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Indexes existing functions and models so agents don't hallucinate duplicate helper functions.
            </p>
            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              PreInvocation Prompt Injection
            </div>
          </div>

          <div
            className="p-5 rounded-2xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[var(--text-primary)]">Living Documentation Currency</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Measures timestamp delta between implementation code and docs to prevent architectural decay.
            </p>
            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              Fresh / Stale / Missing Engine
            </div>
          </div>

          <div
            className="p-5 rounded-2xl border space-y-3 sm:col-span-2 lg:col-span-2"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[var(--text-primary)]">Unified Multi-Agent Rule Generator</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              One single governance specification automatically renders native files across Google Antigravity (<code className="text-purple-300">AGENTS.md</code>), Claude Code (<code className="text-purple-300">CLAUDE.md</code>), Cursor (<code className="text-purple-300">.cursorrules</code>), and GitHub Copilot (<code className="text-purple-300">.github/copilot-instructions.md</code>).
            </p>
            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
              1-Click Provisioning Hub
            </div>
          </div>
        </div>
      </section>

      {/* 5. COMPONENT REGISTRY SPOTLIGHT: PROMPT BEFORE VS AFTER */}
      <section className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Component Registry: Before vs After Injection
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            How PreInvocation hooks eliminate duplicate code across autonomous agent writes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Before */}
          <div
            className="p-4 rounded-xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
          >
            <div className="text-xs font-mono font-bold text-red-400">
              Without DevSentinel (Hallucinated Helper)
            </div>
            <CodeBlock
              code={`# Agent creates duplicate utility:
import hashlib

def custom_sha256(payload: str) -> str:
    # Redundant! Already exists in core
    return hashlib.sha256(payload.encode()).hexdigest()`}
              filename="backend/utils/custom_hash.py"
            />
          </div>

          {/* After */}
          <div
            className="p-4 rounded-xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'rgba(16, 185, 129, 0.3)' }}
          >
            <div className="text-xs font-mono font-bold text-emerald-400">
              With DevSentinel (Existing Utility Reused)
            </div>
            <CodeBlock
              code={`# PreInvocation injected existing component:
from devsentinel.core.validators import compute_sha256_hash

token = compute_sha256_hash("payload")
# Zero duplicate code persisted.`}
              filename="backend/services/token.py"
            />
          </div>
        </div>
      </section>

      {/* 6. TWO FORM FACTORS: SIDE BY SIDE */}
      <section className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Designed for Both Desktop and IDE Sidebar
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Seamless workflow transition between Full Mission Control and the 300px VS Code Activity Bar Dock.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Form Factor 1: Desktop Mission Control Preview */}
          <div
            className="lg:col-span-7 p-5 rounded-2xl border space-y-4"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] border-b pb-2 border-[var(--border-subtle)]">
              <span>Full Mission Control (1440px)</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400">Executive Web</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-lg border bg-[var(--bg-surface)] border-[var(--border-subtle)] text-center">
                <div className="text-xs text-[var(--text-muted)] font-mono">HEALTH</div>
                <div className="text-lg font-bold font-mono text-emerald-400">60 C</div>
              </div>
              <div className="p-3 rounded-lg border bg-[var(--bg-surface)] border-[var(--border-subtle)] text-center">
                <div className="text-xs text-[var(--text-muted)] font-mono">FILES</div>
                <div className="text-lg font-bold font-mono text-white">62</div>
              </div>
              <div className="p-3 rounded-lg border bg-[var(--bg-surface)] border-[var(--border-subtle)] text-center">
                <div className="text-xs text-[var(--text-muted)] font-mono">FINDINGS</div>
                <div className="text-lg font-bold font-mono text-amber-400">22</div>
              </div>
            </div>
          </div>

          {/* Form Factor 2: Extension Dock Mockup */}
          <div
            className="lg:col-span-5 p-4 rounded-2xl border space-y-3"
            style={{
              backgroundColor: 'var(--vscode-sideBar-background, #181818)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="flex items-center justify-between border-b pb-2 border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <MiniGauge score={60} grade="C" />
                <span className="font-bold text-xs text-white">DevSentinel Dock</span>
              </div>
              <span className="text-[10px] font-mono text-cyan-400">300px Compact</span>
            </div>
            <div className="text-[11px] font-mono text-[var(--text-secondary)] space-y-1">
              <div className="flex justify-between">
                <span>Guardrails:</span>
                <span className="text-emerald-400">Active (PreToolUse)</span>
              </div>
              <div className="flex justify-between">
                <span>Editor Bridge:</span>
                <span className="text-indigo-400">postMessage Ready</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PERSONA ENTRY: THREE ROLES */}
      <section className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-1">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Experience DevSentinel Through Real Personas
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            One-click instantaneous authorization with pre-seeded SQLite enterprise credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => handlePersonaSelect('architect')}
            className="p-5 rounded-2xl border text-left space-y-3 transition-all hover:border-[var(--brand-primary)] cursor-pointer group"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-indigo-400">Lead Architect</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </div>
            <div className="font-bold text-sm text-white">Alex Vance</div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Enforces module boundaries, service layer separation, and reusable components.
            </p>
          </button>

          <button
            onClick={() => handlePersonaSelect('security')}
            className="p-5 rounded-2xl border text-left space-y-3 transition-all hover:border-red-500/50 cursor-pointer group"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-red-400">Security Officer</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </div>
            <div className="font-bold text-sm text-white">Elena Rostova</div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Monitors credential exposures, Bandit AST injection flaws, and security gates.
            </p>
          </button>

          <button
            onClick={() => handlePersonaSelect('ai_eng')}
            className="p-5 rounded-2xl border text-left space-y-3 transition-all hover:border-cyan-500/50 cursor-pointer group"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400">AI Platform Eng</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </div>
            <div className="font-bold text-sm text-white">Devon Miles</div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Configures multi-agent prompts, hook life-cycles, and fleet rule provisioning.
            </p>
          </button>
        </div>
      </section>

      {/* 8. OPEN-SOURCE FOOTER & QUICKSTART */}
      <footer
        className="max-w-5xl mx-auto px-4 pt-10 border-t border-[var(--border-subtle)] space-y-8"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-mono font-bold text-sm text-white">DevSentinel Governance</div>
            <div className="text-xs text-[var(--text-muted)]">
              Apache 2.0 Open Source Platform • Deterministic Agent Guardrails
            </div>
          </div>

          {/* Copyable Quickstart */}
          <div
            className="p-2.5 rounded-xl border flex items-center gap-3 font-mono text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Terminal className="w-4 h-4 text-[var(--brand-primary)]" />
            <span className="text-[var(--text-secondary)]">pip install devsentinel-cli && devsentinel init</span>
            <button
              onClick={handleCopyQuickstart}
              aria-label="Copy quickstart command"
              className="p-1 rounded hover:bg-[var(--bg-card)] text-slate-400 hover:text-white transition-colors"
            >
              {copiedQuickstart ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
