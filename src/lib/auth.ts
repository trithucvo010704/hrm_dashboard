'use client';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USERNAME_KEY = 'auth_username';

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

export const getStoredRefreshToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }
  return null;
};

export const setStoredAccessToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const setAuthData = (token: string, username: string, refreshToken?: string | null) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, username);
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  }
};

export const clearAuthData = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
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
