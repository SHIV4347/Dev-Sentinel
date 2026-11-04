import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserRole, WorkspaceItem } from '../types/api';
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

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  token: string | null;
  activeWorkspace: string;
  activeWorkspaceItem: WorkspaceItem | null;
  workspaces: WorkspaceItem[];
  loadingAuth: boolean;
  engineOnline: boolean;
  authError: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  register: (data: { email: string; password: string; name: string; role: string; workspace: string }, rememberMe?: boolean) => Promise<boolean>;
  loginWithDemo: (demoId: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  switchWorkspace: (workspaceIdOrName: string) => Promise<void>;
  addWorkspace: (name: string, path: string) => Promise<WorkspaceItem | null>;
  refreshWorkspaces: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('devsentinel_auth_token') || sessionStorage.getItem('devsentinel_auth_token');
  });

  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('devsentinel_user_profile') || sessionStorage.getItem('devsentinel_user_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const [activeWorkspaceItem, setActiveWorkspaceItem] = useState<WorkspaceItem | null>(null);

  const [activeWorkspace, setActiveWorkspace] = useState<string>(() => {
    if (typeof window === 'undefined') return 'No active workspace';
    return (
      localStorage.getItem('devsentinel_workspace') ||
      sessionStorage.getItem('devsentinel_workspace') ||
      'No active workspace'
    );
  });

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
      if (Array.isArray(ws)) {
        setWorkspaces(ws);
        const active = ws.find((w) => w.is_active) || ws[0] || null;
        if (active) {
          setActiveWorkspaceItem(active);
          setActiveWorkspace(active.name);
          if (typeof window !== 'undefined') {
            const storage = localStorage.getItem('devsentinel_auth_token') ? localStorage : sessionStorage;
            storage.setItem('devsentinel_workspace', active.name);
          }
        } else {
          setActiveWorkspaceItem(null);
          setActiveWorkspace('No workspace connected');
        }
      }
    } catch {
      // Offline fallback
    }
  }, []);

  // Verify token on mount with backend
  useEffect(() => {
    const verifySession = async () => {
      const storedToken =
        (typeof window !== 'undefined' &&
          (localStorage.getItem('devsentinel_auth_token') || sessionStorage.getItem('devsentinel_auth_token'))) ||
        null;

      if (storedToken) {
        try {
          const profile = await apiClient.getMe();
          setUser(profile);
          const targetStorage = localStorage.getItem('devsentinel_auth_token') ? localStorage : sessionStorage;
          targetStorage.setItem('devsentinel_user_profile', JSON.stringify(profile));
          await loadWorkspaces();
        } catch (err: any) {
          if (err?.code === 'UNAUTHORIZED') {
            logout();
          }
        }
      } else {
        await loadWorkspaces();
      }
    };
    verifySession();
  }, [loadWorkspaces]);

  const saveAuthSession = (authToken: string, profile: UserProfile, remember: boolean = true) => {
    setToken(authToken);
    setUser(profile);
    if (typeof window !== 'undefined') {
      if (remember) {
        localStorage.setItem('devsentinel_auth_token', authToken);
        localStorage.setItem('devsentinel_user_profile', JSON.stringify(profile));
        sessionStorage.removeItem('devsentinel_auth_token');
        sessionStorage.removeItem('devsentinel_user_profile');
      } else {
        sessionStorage.setItem('devsentinel_auth_token', authToken);
        sessionStorage.setItem('devsentinel_user_profile', JSON.stringify(profile));
        localStorage.removeItem('devsentinel_auth_token');
        localStorage.removeItem('devsentinel_user_profile');
      }
    }
  };

  const login = async (email: string, password: string, rememberMe: boolean = true): Promise<boolean> => {
    setLoadingAuth(true);
    setAuthError(null);
    try {
      const res = await apiClient.login({ email, password });
      saveAuthSession(res.access_token, res.user, rememberMe);
      await loadWorkspaces();
      return true;
    } catch (err: any) {
      setAuthError(err.message || 'Invalid email or password.');
      return false;
    } finally {
      setLoadingAuth(false);
    }
  };

  const register = async (
    data: {
      email: string;
      password: string;
      name: string;
      role: string;
      workspace: string;
    },
    rememberMe: boolean = true
  ): Promise<boolean> => {
    setLoadingAuth(true);
    setAuthError(null);
    try {
      const res = await apiClient.register(data);
      saveAuthSession(res.access_token, res.user, rememberMe);
      await loadWorkspaces();
      return true;
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed. Please check inputs.');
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
      saveAuthSession(res.access_token, res.user, true);
      await loadWorkspaces();
      return true;
    } catch (err: any) {
      const persona = DEMO_PERSONAS.find((p) => p.id === demoId) || DEMO_PERSONAS[0];
      const localProfile: UserProfile = {
        id: `usr_${persona.id}`,
        name: persona.name,
        email: persona.email,
        role: persona.role,
        workspace: activeWorkspace,
        created_at: new Date().toISOString(),
      };
      saveAuthSession('local-demo-token', localProfile, true);
      return true;
    } finally {
      setLoadingAuth(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAuthError(null);
    setWorkspaces([]);
    setActiveWorkspaceItem(null);
    setActiveWorkspace('No workspace connected');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('devsentinel_auth_token');
      localStorage.removeItem('devsentinel_user_profile');
      localStorage.removeItem('devsentinel_workspace');
      sessionStorage.removeItem('devsentinel_auth_token');
      sessionStorage.removeItem('devsentinel_user_profile');
      sessionStorage.removeItem('devsentinel_workspace');
    }
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    const updated = { ...user, role: newRole };
    setUser(updated);
    if (typeof window !== 'undefined') {
      const storage = localStorage.getItem('devsentinel_auth_token') ? localStorage : sessionStorage;
      storage.setItem('devsentinel_user_profile', JSON.stringify(updated));
    }
  };

  const switchWorkspace = async (workspaceIdOrName: string) => {
    const target = workspaces.find((w) => w.id === workspaceIdOrName || w.name === workspaceIdOrName);
    if (target) {
      try {
        await apiClient.activateWorkspace(target.id);
      } catch (err) {
        console.warn('Failed to switch workspace on backend:', err);
      }
      setActiveWorkspaceItem(target);
      setActiveWorkspace(target.name);
      if (typeof window !== 'undefined') {
        const storage = localStorage.getItem('devsentinel_auth_token') ? localStorage : sessionStorage;
        storage.setItem('devsentinel_workspace', target.name);
      }
    } else {
      setActiveWorkspace(workspaceIdOrName);
    }
  };

  const addWorkspace = async (name: string, path: string): Promise<WorkspaceItem | null> => {
    try {
      const created = await apiClient.createWorkspace({ name, path });
      await loadWorkspaces();
      return created;
    } catch (err) {
      console.error('Failed to add workspace:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        token,
        activeWorkspace,
        activeWorkspaceItem,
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
        addWorkspace,
        refreshWorkspaces: loadWorkspaces,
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
