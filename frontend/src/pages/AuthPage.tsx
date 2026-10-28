import React, { useState } from 'react';
import {
  Shield,
  KeyRound,
  Sparkles,
  ArrowRight,
  Lock,
  Mail,
  User,
  Building,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Zap,
} from 'lucide-react';
import { useAuth, DEMO_PERSONAS } from '../context/AuthContext';
import { UserRole } from '../types/api';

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
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('Lead Architect');
  const [workspaceName, setWorkspaceName] = useState('dev-sentinel');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const handleTabSwitch = (tab: 'demo' | 'signin' | 'register') => {
    setActiveTab(tab);
    clearError();
    setSuccessBanner(null);
  };

  const handleSelectDemo = async (demoId: string) => {
    clearError();
    const ok = await loginWithDemo(demoId);
    if (ok) {
      setSuccessBanner('Demo persona authorized.');
      setTimeout(() => {
        onSuccess();
      }, 500);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const ok = await login(email, password);
    if (ok) {
      setSuccessBanner('Session active. Redirecting to workspace...');
      setTimeout(() => {
        onSuccess();
      }, 500);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const ok = await register({
      email,
      password,
      name: fullName || email.split('@')[0],
      role,
      workspace: workspaceName || 'dev-sentinel',
    });
    if (ok) {
      setSuccessBanner('Account provisioned in SQLite. Redirecting...');
      setTimeout(() => {
        onSuccess();
      }, 500);
    }
  };

  const quickFillCredentials = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setActiveTab('signin');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 text-slate-100">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/90 shadow-2xl backdrop-blur-2xl">
        {/* Left Side: Brand & Governance Overview */}
        <div className="lg:col-span-5 p-8 sm:p-10 bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-950 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 relative overflow-hidden">
          {/* Subtle Ambient Mesh */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <span className="font-extrabold text-lg text-white tracking-tight">DevSentinel</span>
                <span className="block text-[11px] font-mono text-indigo-400">Enterprise AI Governance</span>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <h2 className="text-2xl font-bold text-white tracking-tight leading-snug">
                Deterministic Guardrails for Engineering Fleets
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Log in or select a demo persona to inspect real-time agent tool interceptions, manage living documentation, and provision fleet policies.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-slate-300">Live Bandit AST & Credential Scanning</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="text-xs text-slate-300">AST Reusable Component Catalog</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="text-xs text-slate-300">Google Antigravity Lifecycle Hooks</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/80 text-xs text-slate-500 flex items-center justify-between relative z-10">
            <span>DevSentinel v0.6.0</span>
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
              >
                ← Back to Landing
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Tabbed Auth Forms */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Tab Buttons */}
            <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 rounded-2xl gap-1.5 mb-6">
              <button
                onClick={() => handleTabSwitch('demo')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'demo'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Instant Personas</span>
              </button>
              <button
                onClick={() => handleTabSwitch('signin')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'signin'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => handleTabSwitch('register')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'register'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Register</span>
              </button>
            </div>

            {/* Error or Success notification */}
            {authError && (
              <div className="p-3 mb-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{authError}</span>
              </div>
            )}
            {successBanner && (
              <div className="p-3 mb-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{successBanner}</span>
              </div>
            )}

            {/* TAB 1: DEMO PERSONAS */}
            {activeTab === 'demo' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">Select a Testing Persona</h3>
                  <p className="text-xs text-slate-400">
                    Immediately experience the platform with real SQLite pre-seeded enterprise accounts:
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  {DEMO_PERSONAS.map((demo) => (
                    <button
                      key={demo.id}
                      disabled={loadingAuth}
                      onClick={() => handleSelectDemo(demo.id)}
                      className="w-full p-4 rounded-2xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/60 hover:border-indigo-500/50 text-left transition-all flex items-center justify-between group disabled:opacity-60"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 font-bold flex items-center justify-center text-sm shadow-inner">
                          {demo.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-white group-hover:text-indigo-300 transition-colors flex items-center gap-2">
                            <span>{demo.name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/60 text-slate-300 font-mono">
                              {demo.badge}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{demo.description}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">{demo.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                        {loadingAuth ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <span>Launch</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: SIGN IN */}
            {activeTab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex.vance@devsentinel.local"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-300">Password</label>
                    <button
                      type="button"
                      onClick={() => quickFillCredentials('alex.vance@devsentinel.local')}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Fill Demo Credentials
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loadingAuth}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
                >
                  {loadingAuth ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>Authenticate Session</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 3: REGISTER */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Vance"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="engineer@enterprise.io"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Workspace</label>
                    <input
                      type="text"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder="dev-sentinel"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Lead Architect">Lead Architect</option>
                      <option value="Security Officer">Security Officer</option>
                      <option value="AI Engineer">AI Engineer</option>
                      <option value="Guest Developer">Guest Developer</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 4 characters"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loadingAuth}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5"
                >
                  {loadingAuth ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Create Account & Join</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
