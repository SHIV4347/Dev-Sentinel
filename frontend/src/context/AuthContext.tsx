import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types/api';

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'usr_architect',
    name: 'Alex Vance',
    email: 'alex.vance@enterprise.io',
    role: 'Lead Architect',
    workspace: 'dev-sentinel (Active Repository)',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    isDemo: true,
  },
  {
    id: 'usr_security',
    name: 'Elena Rostova',
    email: 'elena.rostova@secops.io',
    role: 'Security Officer',
    workspace: 'dev-sentinel (Active Repository)',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    isDemo: true,
  },
  {
    id: 'usr_ai_eng',
    name: 'Devon Miles',
    email: 'devon.miles@ai-dev.io',
    role: 'AI Engineer',
    workspace: 'dev-sentinel (Active Repository)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    isDemo: true,
  },
];

export const WORKSPACES = [
  'dev-sentinel (Active Repository)',
  'platform-billing-service',
  'frontend-design-system',
];

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  activeWorkspace: string;
  login: (user: UserProfile) => void;
  loginWithDemo: (demoId: string) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  switchWorkspace: (workspace: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('devsentinel_user_profile');
      return saved ? JSON.parse(saved) : DEMO_USERS[0]; // Default to Alex Vance for instant usability
    } catch {
      return DEMO_USERS[0];
    }
  });

  const [activeWorkspace, setActiveWorkspace] = useState<string>(() => {
    return localStorage.getItem('devsentinel_workspace') || WORKSPACES[0];
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('devsentinel_user_profile', JSON.stringify(user));
    } else {
      localStorage.removeItem('devsentinel_user_profile');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('devsentinel_workspace', activeWorkspace);
  }, [activeWorkspace]);

  const login = (newUser: UserProfile) => {
    setUser(newUser);
  };

  const loginWithDemo = (demoId: string) => {
    const found = DEMO_USERS.find((u) => u.id === demoId) || DEMO_USERS[0];
    setUser(found);
  };

  const logout = () => {
    setUser(null);
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    setUser({ ...user, role: newRole });
  };

  const switchWorkspace = (workspace: string) => {
    setActiveWorkspace(workspace);
    if (user) {
      setUser({ ...user, workspace });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        activeWorkspace,
        login,
        loginWithDemo,
        logout,
        switchRole,
        switchWorkspace,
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
