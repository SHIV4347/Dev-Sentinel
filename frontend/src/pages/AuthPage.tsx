import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Mail,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth, DEMO_PERSONAS } from '../context/AuthContext';
import { UserRole } from '../types/api';
import { Button, Logo } from '../components/sentinel/ui';
import { cn } from '../lib/utils';

interface AuthPageProps {
  onSuccess: () => void;
  onBackToLanding?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBackToLanding }) => {
  const { login, register, loginWithDemo, loadingAuth, authError, clearError } = useAuth();
  const [activeTab, setActiveTab] = useState<'demo' | 'signin' | 'register'>('demo');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role] = useState<UserRole>('Lead Architect');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const handleSelectDemo = async (demoId: string) => {
    clearError();
    const ok = await loginWithDemo(demoId);
    if (ok) {
      setSuccessBanner('Demo persona authorized.');
      setTimeout(() => {
        onSuccess();
      }, 350);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const ok = await login(email, password);
    if (ok) {
      onSuccess();
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const ok = await register({
      email,
      password,
      name: fullName,
      role,
      workspace: 'DevSentinel Core',
    });
    if (ok) {
      onSuccess();
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-background text-foreground font-sans">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" />
      <div className="pointer-events-none absolute inset-0 glow-bg" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          {onBackToLanding ? (
            <button
              onClick={onBackToLanding}
              className="inline-block cursor-pointer hover:opacity-80 transition-opacity"
            >
              <Logo className="justify-center" />
            </button>
          ) : (
            <Logo className="justify-center" />
          )}
          <p className="text-xs text-muted-foreground font-mono">
            Deterministic AI Engineering Governance Platform
          </p>
        </div>

        <div className="panel p-6 shadow-glow border border-border bg-card">
          {/* Tabs */}
          <div className="flex rounded-lg border border-border bg-surface p-1 mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('demo')}
              className={cn(
                'flex-1 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer',
                activeTab === 'demo'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              One-Click Demo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('signin')}
              className={cn(
                'flex-1 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer',
                activeTab === 'signin'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={cn(
                'flex-1 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer',
                activeTab === 'register'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Register
            </button>
          </div>

          {authError && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {successBanner && (
            <div className="mb-4 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-success flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successBanner}</span>
            </div>
          )}

          {/* TAB 1: ONE-CLICK DEMO */}
          {activeTab === 'demo' && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                Select a preconfigured persona to explore DevSentinel immediately without creating credentials:
              </p>
              {DEMO_PERSONAS.map((p) => (
                <button
                  key={p.id}
                  disabled={loadingAuth}
                  onClick={() => handleSelectDemo(p.id)}
                  className="w-full rounded-xl border border-border bg-surface p-3.5 text-left transition-all hover:border-primary/60 hover:bg-card flex items-center justify-between cursor-pointer group"
                >
                  <div>
                    <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      {p.name}
                    </div>
                    <div className="font-mono text-[0.7rem] text-muted-foreground">
                      {p.role} &middot; {p.badge}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                </button>
              ))}
            </div>
          )}

          {/* TAB 2: SIGN IN */}
          {activeTab === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="eyebrow block mb-1.5">Email address</label>
                <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3">
                  <Mail className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full bg-transparent text-sm text-foreground outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="eyebrow block mb-1.5">Password</label>
                <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3">
                  <Lock className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm text-foreground outline-none"
                  />
                </div>
              </div>

              <Button type="submit" disabled={loadingAuth} className="w-full mt-2">
                {loadingAuth ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Sign In to Platform
              </Button>
            </form>
          )}

          {/* TAB 3: REGISTER */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="eyebrow block mb-1.5">Full name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="eyebrow block mb-1.5">Work email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="eyebrow block mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <Button type="submit" disabled={loadingAuth} className="w-full mt-2">
                {loadingAuth ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Create Organization Account
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
