'use client';

import React, { createContext, use, useEffect, useState, useCallback, useMemo } from 'react';
import { AuthUserDto } from '../types';
import { restoreAuthSession } from '../api';
import { AUTH_STATE_CHANGED_EVENT, getStoredUser } from '../auth';

interface AuthContextType {
  user: AuthUserDto | null;
  roles: string[];
  isAdmin: boolean;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const authenticated = await restoreAuthSession();
      setUser(authenticated ? getStoredUser<AuthUserDto>() : null);
    } catch (error) {
      console.error('Failed to restore auth session:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUser();

    const syncStoredUser = () => {
      setUser(getStoredUser<AuthUserDto>());
      setLoading(false);
    };

    window.addEventListener(AUTH_STATE_CHANGED_EVENT, syncStoredUser);
    window.addEventListener('storage', syncStoredUser);
    return () => {
      window.removeEventListener(AUTH_STATE_CHANGED_EVENT, syncStoredUser);
      window.removeEventListener('storage', syncStoredUser);
    };
  }, [fetchUser]);

  const roles = useMemo<string[]>(() => [], []);
  const isAdmin = useMemo(() => roles.includes('admin'), [roles]);

  const value = useMemo(() => ({
    user,
    roles,
    isAdmin,
    loading,
    refreshUser: fetchUser
  }), [user, roles, isAdmin, loading, fetchUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = use(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
