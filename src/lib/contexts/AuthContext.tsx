'use client';

import React, { createContext, use, useEffect, useState, useCallback, useMemo } from 'react';
import { AuthUserDto } from '../types';
import { refreshAuthSession, restoreAuthSession } from '../api';
import { AUTH_STATE_CHANGED_EVENT, getStoredUser } from '../auth';
import { AuthService } from '../services/auth.service';

interface AuthContextType {
  user: AuthUserDto | null;
  roles: AuthUserDto['roles'];
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isUser: boolean;
  canAccessHrm: boolean;
  isPlatformOnly: boolean;
  loading: boolean;
  error: string | null;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const authenticated = await restoreAuthSession();
      if (!authenticated) {
        setUser(null);
        return;
      }
      let currentUser = await AuthService.getMe();
      if (currentUser.principalType === 'PLATFORM' && await refreshAuthSession()) {
        currentUser = await AuthService.getMe();
      }
      setUser(currentUser);
    } catch (reason) {
      console.error('Failed to load current principal:', reason);
      setUser(getStoredUser<AuthUserDto>());
      setError(reason instanceof Error ? reason.message : 'Không tải được quyền truy cập.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUser();

    const syncStoredUser = () => void fetchUser();

    window.addEventListener(AUTH_STATE_CHANGED_EVENT, syncStoredUser);
    window.addEventListener('storage', syncStoredUser);
    return () => {
      window.removeEventListener(AUTH_STATE_CHANGED_EVENT, syncStoredUser);
      window.removeEventListener('storage', syncStoredUser);
    };
  }, [fetchUser]);

  const roles = useMemo<AuthUserDto['roles']>(() => user?.roles ?? [], [user]);
  const isSuperAdmin = useMemo(
    () => roles.includes('SUPER_ADMIN'),
    [roles],
  );
  const isAdmin = useMemo(
    () => user?.principalType === 'TENANT' && roles.includes('ADMIN'),
    [roles, user?.principalType],
  );
  const isUser = useMemo(
    () => user?.principalType === 'TENANT' && roles.includes('USER'),
    [roles, user?.principalType],
  );
  const canAccessHrm = Boolean(user?.businessId) && (isAdmin || isUser);
  const isPlatformOnly = isSuperAdmin && !canAccessHrm;

  const value = useMemo(() => ({
    user,
    roles,
    isSuperAdmin,
    isAdmin,
    isUser,
    canAccessHrm,
    isPlatformOnly,
    loading,
    error,
    refreshUser: fetchUser
  }), [user, roles, isSuperAdmin, isAdmin, isUser, canAccessHrm, isPlatformOnly, loading, error, fetchUser]);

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
