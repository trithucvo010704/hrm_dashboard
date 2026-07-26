'use client';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USERNAME_KEY = 'auth_username';
export const AUTH_STATE_CHANGED_EVENT = 'vtt-auth-state-changed';

const notifyAuthStateChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
  }
};

export const getStoredToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const getStoredUsername = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(USERNAME_KEY);
  }
  return null;
};

export const getStoredUser = <T>() => {
  const serializedUser = getStoredUsername();
  if (!serializedUser) return null;

  try {
    return JSON.parse(serializedUser) as T;
  } catch {
    return null;
  }
};

export const getStoredRefreshToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }
  return null;
};

export const isAccessTokenUsable = (token: string | null, clockSkewSeconds = 30) => {
  if (!token) return false;

  try {
    const [, payload] = token.split('.');
    if (!payload) return false;

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const normalized = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const decoded = JSON.parse(window.atob(normalized)) as { exp?: number };
    if (!decoded.exp) return false;

    return decoded.exp > Math.floor(Date.now() / 1000) + clockSkewSeconds;
  } catch {
    return false;
  }
};

export const setStoredAccessToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    notifyAuthStateChanged();
  }
};

export const setAuthData = (token: string, serializedUser: string, refreshToken?: string | null) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, serializedUser);
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
    notifyAuthStateChanged();
  }
};

export const clearAuthData = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    notifyAuthStateChanged();
  }
};

export const redirectToLogin = () => {
  const idSystemUrl = process.env.NEXT_PUBLIC_ID_SYSTEM_URL;
  const redirectUri = process.env.NEXT_PUBLIC_AUTH_REDIRECT_URI;
  
  if (idSystemUrl && redirectUri) {
    const loginUrl = `${idSystemUrl}?redirect_uri=${encodeURIComponent(redirectUri)}`;
    window.location.href = loginUrl;
  } else {
    window.location.href = '/login';
  }
};

export const logout = () => {
  clearAuthData();
  window.location.href = '/logout';
};
