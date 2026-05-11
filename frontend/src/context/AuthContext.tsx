import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import * as api from '@/lib/api';

const TOKEN_KEY = 'smis_token';
const USER_KEY = 'smis_user';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'displayName' | 'email' | 'phone'>>) => Promise<boolean>;
  isAuthenticated: boolean;
  hasAccess: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token || !user) return;
    api.authMe().then((fetched) => {
      if (fetched) setUser(fetched);
      else {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        setUser(null);
      }
    });
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    const result = await api.authLogin(username.trim(), password);
    if (result) {
      sessionStorage.setItem(TOKEN_KEY, result.token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(result.user));
      setUser(result.user);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<Pick<User, 'displayName' | 'email' | 'phone'>>): Promise<boolean> => {
    const updated = await api.authUpdateProfile(updates);
    if (updated) {
      setUser(updated);
      sessionStorage.setItem(USER_KEY, JSON.stringify(updated));
      return true;
    }
    return false;
  }, []);

  const hasAccess = useCallback((roles: UserRole[]) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return roles.includes(user.role);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, isAuthenticated: !!user, hasAccess }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
