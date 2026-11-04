import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Loader2,
  ShieldCheck,
  KeyRound,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Logo } from '../components/sentinel/ui';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/utils';

interface AuthPageProps {
  onSuccess: () => void;
  onBackToLanding?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBackToLanding }) => {
  const { login, register, loginWithDemo, activeWorkspace, workspaces, loadingAuth, authError, clearError } = useAuth();
  const { success: showToastSuccess } = useToast();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');

  // Sign In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register state (auto-assigns workspace & role)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Password validation & strength
  const [passError, setPassError] = useState<string | null>(null);

  const calculatePasswordStrength = (pass: string): { score: number; label: string; color: string } => {
    if (!pass) return { score: 0, label: '', color: 'bg-border' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[A-Z]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;

    switch (score) {
      case 1:
        return { score: 25, label: 'Weak', color: 'bg-destructive' };
      case 2:
        return { score: 50, label: 'Fair', color: 'bg-warning' };
      case 3:
        return { score: 75, label: 'Good', color: 'bg-caramel' };
      case 4:
      default:
        return { score: 100, label: 'Strong', color: 'bg-success' };
    }
  };

  const strength = calculatePasswordStrength(regPassword);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setPassError(null);

    const emailClean = loginEmail.trim();
    if (!emailClean) {
      setPassError('Please enter your work email.');
      return;
    }
    if (!loginPassword) {
      setPassError('Please enter your account password.');
      return;
    }

    const ok = await login(emailClean, loginPassword, rememberMe);
    if (ok) {
      showToastSuccess('Signed in successfully', 'Welcome back to DevSentinel Mission Control.');
      onSuccess();
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setPassError(null);

    const nameClean = regName.trim();
    const emailClean = regEmail.trim();

    if (!nameClean) {
      setPassError('Please enter your full name.');
      return;
    }

    if (!emailClean || !emailClean.includes('@')) {
      setPassError('Please enter a valid work email address.');
      return;
    }

    if (regPassword.length < 6) {
      setPassError('Password must be at least 6 characters.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setPassError('Passwords do not match. Please verify your confirmation password.');
      return;
    }

    if (!agreeTerms) {
      setPassError('Please accept the engineering governance terms to continue.');
      return;
    }

    const autoWorkspace = activeWorkspace || (workspaces && workspaces[0]?.name) || 'Default Workspace';
    const ok = await register(
      {
        email: emailClean,
        password: regPassword,
        name: nameClean,
        role: 'Lead Architect',
        workspace: autoWorkspace,
      },
      rememberMe
    );

    if (ok) {
      showToastSuccess('Account created successfully', `Welcome to DevSentinel, ${nameClean}!`);
      onSuccess();
    }
  };

  const handleFillDemoCreds = () => {
    setLoginEmail('alex.vance@devsentinel.local');
    setLoginPassword('password123');
    clearError();
    setPassError(null);
  };

  const handleInstantDemoLogin = async (personaId: string) => {
    clearError();
    setPassError(null);
    const ok = await loginWithDemo(personaId);
    if (ok) {
      showToastSuccess('Instant Demo Session Active', 'Signed in via verified persona.');
      onSuccess();
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 bg-background text-foreground font-sans">
      {/* Background Grids & Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" />
      <div className="pointer-events-none absolute inset-0 glow-bg" />

      <div className="relative z-10 w-full max-w-lg space-y-6 animate-rise">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          {onBackToLanding ? (
            <button
              onClick={onBackToLanding}
              className="inline-block cursor-pointer hover:opacity-85 transition-opacity"
              title="Return to DevSentinel Public Portal"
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

        {/* Main Authentication Card */}
        <div className="panel p-6 sm:p-8 shadow-glow border border-border bg-card rounded-2xl">
          {/* Header Switcher Tabs */}
          <div className="flex rounded-xl border border-border bg-surface p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                clearError();
                setPassError(null);
              }}
              className={cn(
                'flex-1 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer select-none text-center',
                mode === 'signin'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                clearError();
                setPassError(null);
              }}
              className={cn(
                'flex-1 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer select-none text-center',
                mode === 'register'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Create Account
            </button>
          </div>

          {/* Error Alert Display */}
          {(authError || passError) && (
            <div className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center justify-between gap-2.5 animate-rise">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="font-medium">{passError || authError}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setPassError(null);
                }}
                className="text-destructive/70 hover:text-destructive cursor-pointer p-0.5"
                title="Dismiss message"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* ============================================================== */}
          {/* 1. SIGN IN FORM                                                */}
          {/* ============================================================== */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <div className="mb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground font-sans">
                    Welcome back
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Enter your work email and password to access your governance console.
                  </p>
                </div>
              </div>

              <div>
                <label className="eyebrow block mb-1.5 text-xs">Work Email</label>
                <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3 focus-within:border-primary transition-colors">
                  <Mail className="h-4 w-4 text-muted-foreground mr-2.5 shrink-0" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (authError || passError) {
                        clearError();
                        setPassError(null);
                      }
                    }}
                    placeholder="name@company.com"
                    className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="eyebrow text-xs">Password</label>
                  <button
                    type="button"
                    onClick={handleFillDemoCreds}
                    className="text-[0.7rem] font-medium text-caramel hover:underline cursor-pointer flex items-center gap-1"
                    title="Auto-fill verified demo credentials"
                  >
                    <KeyRound className="h-3 w-3" /> Auto-fill Demo
                  </button>
                </div>
                <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3 focus-within:border-primary transition-colors">
                  <Lock className="h-4 w-4 text-muted-foreground mr-2.5 shrink-0" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (authError || passError) {
                        clearError();
                        setPassError(null);
                      }
                    }}
                    placeholder="••••••••••••"
                    className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="p-1 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                    title={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-border accent-primary cursor-pointer h-3.5 w-3.5"
                  />
                  <span className="text-xs text-muted-foreground">Remember this session</span>
                </label>
              </div>

              <Button
                type="submit"
                disabled={loadingAuth}
                className="w-full h-10 mt-2 shadow-sm font-semibold"
              >
                {loadingAuth ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Authenticating…
                  </>
                ) : (
                  <>
                    Sign In to Workspace <ArrowRight className="h-4 w-4 ml-1.5" />
                  </>
                )}
              </Button>

              {/* Instant One-Click Persona Login */}
              <div className="pt-2">
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-border"></div>
                  <span className="flex-shrink mx-3 text-[0.65rem] font-mono text-muted-foreground uppercase tracking-wider">
                    Instant Demo Personas
                  </span>
                  <div className="flex-grow border-t border-border"></div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => handleInstantDemoLogin('architect')}
                    disabled={loadingAuth}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-center text-xs font-medium text-foreground hover:bg-card hover:border-primary/40 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold truncate">Alex Vance</div>
                    <div className="text-[0.65rem] text-muted-foreground truncate">Architect</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInstantDemoLogin('security')}
                    disabled={loadingAuth}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-center text-xs font-medium text-foreground hover:bg-card hover:border-primary/40 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold truncate">Elena Rostova</div>
                    <div className="text-[0.65rem] text-muted-foreground truncate">Security</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInstantDemoLogin('ai_eng')}
                    disabled={loadingAuth}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-center text-xs font-medium text-foreground hover:bg-card hover:border-primary/40 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold truncate">Devon Miles</div>
                    <div className="text-[0.65rem] text-muted-foreground truncate">AI Engineer</div>
                  </button>
                </div>
              </div>

              <div className="pt-2 text-center text-xs text-muted-foreground">
                Don&apos;t have an organization account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    clearError();
                    setPassError(null);
                  }}
                  className="text-foreground font-semibold hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </div>
            </form>
          )}

              {/* ============================================================== */}
              {/* 2. INDUSTRY-STANDARD REGISTER FORM                             */}
              {/* ============================================================== */}
              {mode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="mb-2">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground font-sans">
                      Create your developer account
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Start real-time AST governance and automated secret gates across your repositories.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="eyebrow block mb-1 text-xs">Full Name</label>
                      <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3 focus-within:border-primary transition-colors">
                        <User className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
                        <input
                          type="text"
                          required
                          autoFocus
                          value={regName}
                          onChange={(e) => {
                            setRegName(e.target.value);
                            if (authError || passError) {
                              clearError();
                              setPassError(null);
                            }
                          }}
                          placeholder="Alex Vance"
                          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="eyebrow block mb-1 text-xs">Work Email</label>
                      <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3 focus-within:border-primary transition-colors">
                        <Mail className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => {
                            setRegEmail(e.target.value);
                            if (authError || passError) {
                              clearError();
                              setPassError(null);
                            }
                          }}
                          placeholder="alex@company.com"
                          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="eyebrow block mb-1 text-xs">Password (Min 6 characters)</label>
                    <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3 focus-within:border-primary transition-colors">
                      <Lock className="h-4 w-4 text-muted-foreground mr-2.5 shrink-0" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={(e) => {
                          setRegPassword(e.target.value);
                          if (authError || passError) {
                            clearError();
                            setPassError(null);
                          }
                        }}
                        placeholder="Min 6 characters"
                        className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* Real-time strength meter */}
                    {regPassword && (
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center justify-between text-[0.65rem] font-mono text-muted-foreground">
                          <span>Strength</span>
                          <span className="font-semibold text-foreground">{strength.label}</span>
                        </div>
                        <div className="h-1 w-full bg-surface rounded-full overflow-hidden">
                          <div
                            className={cn('h-full transition-all duration-300', strength.color)}
                            style={{ width: `${strength.score}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="eyebrow block mb-1 text-xs">Confirm Password</label>
                    <div className="flex h-10 items-center rounded-lg border border-border bg-surface px-3 focus-within:border-primary transition-colors">
                      <ShieldCheck className="h-4 w-4 text-muted-foreground mr-2.5 shrink-0" />
                      <input
                        type={showRegConfirmPassword ? 'text' : 'password'}
                        required
                        value={regConfirmPassword}
                        onChange={(e) => {
                          setRegConfirmPassword(e.target.value);
                          if (authError || passError) {
                            clearError();
                            setPassError(null);
                          }
                        }}
                        placeholder="Re-enter password"
                        className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground font-mono"
                      />
                      <div className="flex items-center gap-1.5 shrink-0 ml-1">
                        {regConfirmPassword && (
                          <span title={regConfirmPassword === regPassword ? 'Passwords match' : 'Passwords do not match'}>
                            {regConfirmPassword === regPassword ? (
                              <Check className="h-4 w-4 text-success" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-destructive" />
                            )}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                          aria-label={showRegConfirmPassword ? 'Hide password' : 'Show password'}
                          className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          {showRegConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="rounded border-border accent-primary cursor-pointer mt-0.5 h-3.5 w-3.5"
                      />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        I agree to the engineering standards, architecture rules, and security policies of DevSentinel.
                      </span>
                    </label>
                  </div>

                  <Button
                    type="submit"
                    disabled={loadingAuth}
                    className="w-full h-10 mt-2 shadow-sm font-semibold"
                  >
                    {loadingAuth ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Creating Account…
                      </>
                    ) : (
                      <>
                        Create Account <ArrowRight className="h-4 w-4 ml-1.5" />
                      </>
                    )}
                  </Button>

                  <div className="pt-2 text-center text-xs text-muted-foreground">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        clearError();
                        setPassError(null);
                      }}
                      className="text-foreground font-semibold hover:underline cursor-pointer"
                    >
                      Sign in here
                    </button>
                  </div>
                </form>
              )}
            </div>
      </div>
      </div>
      );
};
