import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserRole } from '../types/api';
import { apiClient } from '../lib/apiClient';

export interface DemoPersona {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  description: string;
  badge: string;
}

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: 'architect',
    name: 'Alex Vance',
    email: 'alex.vance@devsentinel.local',
    role: 'Lead Architect',
    description: 'Enforces architectural boundaries, module hierarchy, and system design rules.',
    badge: 'Lead Architect',
  },
  {
    id: 'security',
    name: 'Elena Rostova',
    email: 'elena.rostova@devsentinel.local',
    role: 'Security Officer',
    description: 'Monitors credential leakage, Bandit AST vulnerabilities, and PR gate security.',
    badge: 'Security Officer',
  },
  {
    id: 'ai_eng',
    name: 'Devon Miles',
    email: 'devon.miles@devsentinel.local',
    role: 'AI Engineer',
    description: 'Configures multi-agent prompts, tool interceptors, and AST reusable components.',
    badge: 'AI Platform Engineer',
  },
];

export const DEMO_USERS = DEMO_PERSONAS;

export const WORKSPACES: string[] = [
  'Dev Sentinel (Active Repository)',
  'devsentinel-governance-core',
  'frontend-mission-control',
];

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  token: string | null;
  activeWorkspace: string;
  workspaces: string[];
  loadingAuth: boolean;
  engineOnline: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { email: string; password: string; name: string; role: string; workspace: string }) => Promise<boolean>;
  loginWithDemo: (demoId: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  switchWorkspace: (workspace: string) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('devsentinel_auth_token'));
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('devsentinel_user_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeWorkspace, setActiveWorkspace] = useState<string>(() => {
    return localStorage.getItem('devsentinel_workspace') || 'Dev Sentinel (Active Repository)';
  });

  const [workspaces, setWorkspaces] = useState<string[]>(WORKSPACES);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(false);
  const [engineOnline, setEngineOnline] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearError = () => setAuthError(null);

  // Subscribe to engine connectivity and auth errors
  useEffect(() => {
    const unsubEngine = apiClient.onEngineStatusChange((online) => {
      setEngineOnline(online);
    });

    const unsubAuth = apiClient.onAuthError(() => {
      logout();
    });

    return () => {
      unsubEngine();
      unsubAuth();
    };
  }, []);

  // Load workspaces from backend
  const loadWorkspaces = useCallback(async () => {
    try {
      const ws = await apiClient.getWorkspaces();
      if (ws && ws.length > 0) {
        setWorkspaces(ws);
      }
    } catch {
      // Fallback to default
    }
  }, []);

  // Verify token on mount with backend
  useEffect(() => {
    loadWorkspaces();
    const verifySession = async () => {
      const storedToken = localStorage.getItem('devsentinel_auth_token');
      if (storedToken) {
        try {
          const profile = await apiClient.getMe();
          setUser(profile);
          localStorage.setItem('devsentinel_user_profile', JSON.stringify(profile));
        } catch {
          logout();
        }
      }
    };
    verifySession();
  }, [loadWorkspaces]);

  const saveAuthSession = (authToken: string, profile: UserProfile) => {
    setToken(authToken);
    setUser(profile);
    localStorage.setItem('devsentinel_auth_token', authToken);
    localStorage.setItem('devsentinel_user_profile', JSON.stringify(profile));
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoadingAuth(true);
    setAuthError(null);
    try {
      const res = await apiClient.login({ email, password });
      saveAuthSession(res.access_token, res.user);
      return true;
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please check credentials.');
      return false;
    } finally {
      setLoadingAuth(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    name: string;
    role: string;
    workspace: string;
  }): Promise<boolean> => {
    setLoadingAuth(true);
    setAuthError(null);
    try {
      const res = await apiClient.register(data);
      saveAuthSession(res.access_token, res.user);
      return true;
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed.');
      return false;
    } finally {
      setLoadingAuth(false);
    }
  };

  const loginWithDemo = async (demoId: string): Promise<boolean> => {
    setLoadingAuth(true);
    setAuthError(null);
    try {
      const res = await apiClient.demoLogin(demoId);
      saveAuthSession(res.access_token, res.user);
      return true;
    } catch (err: any) {
      // Fallback local persona if backend is offline
      const persona = DEMO_PERSONAS.find((p) => p.id === demoId) || DEMO_PERSONAS[0];
      const localProfile: UserProfile = {
        id: `usr_${persona.id}`,
        name: persona.name,
        email: persona.email,
        role: persona.role,
        workspace: activeWorkspace,
        created_at: new Date().toISOString(),
      };
      saveAuthSession('local-demo-token', localProfile);
      return true;
    } finally {
      setLoadingAuth(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('devsentinel_auth_token');
    localStorage.removeItem('devsentinel_user_profile');
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    const updated = { ...user, role: newRole };
    setUser(updated);
    localStorage.setItem('devsentinel_user_profile', JSON.stringify(updated));
  };

  const switchWorkspace = (workspace: string) => {
    setActiveWorkspace(workspace);
    localStorage.setItem('devsentinel_workspace', workspace);
    if (user) {
      const updated = { ...user, workspace };
      setUser(updated);
      localStorage.setItem('devsentinel_user_profile', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        token,
        activeWorkspace,
        workspaces,
        loadingAuth,
        engineOnline,
        authError,
        login,
        register,
        loginWithDemo,
        logout,
        switchRole,
        switchWorkspace,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
