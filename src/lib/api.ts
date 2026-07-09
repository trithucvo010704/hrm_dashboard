/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import {
  clearAuthData,
  getStoredRefreshToken,
  getStoredToken,
  redirectToLogin,
  setAuthData,
} from './auth';
import { ApiResponse } from './types/common';
import { AuthResponse } from './types';
import { getDashboardMockResponse } from '@/mocks/mock-response-registry';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// Create a unified Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = axios
      .post<ApiResponse<AuthResponse>>(`${API_BASE_URL}/base/auth/refresh-token`, { refreshToken }, {
        headers: { 'Content-Type': 'application/json' },
      })
      .then((response) => {
        const auth = response.data?.data;
        if (!auth?.accessToken) return null;
        setAuthData(auth.accessToken, JSON.stringify(auth.user), auth.refreshToken);
        return auth.accessToken;
      })
      .catch((error) => {
        console.error('Token refresh failed:', error);
        clearAuthData();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function requireAccessToken() {
  const token = getStoredToken();
  if (token) return token;
  return refreshAccessToken();
}

function shouldRequireAuth(url: string) {
  return ![
    '/base/auth/google',
    '/base/auth/facebook',
    '/base/auth/refresh-token',
    '/base/auth/dev-token',
    '/base/auth/dev-businesses',
  ].some((publicPath) => url.startsWith(publicPath));
}

// Interceptor to add Bearer token dynamically
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle 401 responses globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      shouldRequireAuth(originalRequest.url || '')
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);

function getRequestData(body: unknown) {
  if (!body) {
    return undefined;
  }
  if (body instanceof FormData) {
    return body;
  }
  if (typeof body === 'string') {
    return JSON.parse(body);
  }
  return body;
}

function getRequestHeaders(headers: Record<string, string> = {}, body?: unknown) {
  if (!(body instanceof FormData)) {
    return headers;
  }
  const nextHeaders = { ...headers };
  delete nextHeaders['Content-Type'];
  delete nextHeaders['content-type'];
  return nextHeaders;
}

/**
 * Standard fetch polyfill wrapper powered by Axios underneath
 */
export async function apiFetch(url: string, options: any = {}) {
  const cleanedUrl = url.replace(/\/app\/\/app\//g, '/app/');
  const mockData = getDashboardMockResponse(cleanedUrl);
  if (mockData !== null) {
    return {
      status: 200,
      json: async () => mockData,
    } as unknown as Response;
  }

  const token = shouldRequireAuth(cleanedUrl) ? await requireAccessToken() : true;
  if (!token) {
    redirectToLogin();
    return new Promise<Response>(() => {});
  }

  try {
    const headers = getRequestHeaders({ ...options.headers }, options.body);
    const method = options.method || 'GET';
    const data = getRequestData(options.body);

    const response = await api({
      url: cleanedUrl,
      method,
      headers,
      data,
    });

    return {
      status: response.status,
      json: async () => response.data,
    } as unknown as Response;
  } catch (error: any) {
    console.error('apiFetch failed:', error);
    if (error.response && error.response.status === 401) {
      const newToken = await refreshAccessToken();
      if (newToken) return apiFetch(cleanedUrl, options);
      redirectToLogin();
      return new Promise<Response>(() => {});
    }
    throw error;
  }
}

/**
 * High-level standard fetch wrapper for our services, powered by Axios
 */
export async function fetchData<T>(url: string, options: any = {}): Promise<T> {
  const cleanedUrl = url.replace(/\/app\/\/app\//g, '/app/');
  const mockData = getDashboardMockResponse(cleanedUrl);
  if (mockData !== null) {
    return mockData as T;
  }

  try {
    const token = shouldRequireAuth(cleanedUrl) ? await requireAccessToken() : true;
    if (!token) {
      redirectToLogin();
      return new Promise<T>(() => {});
    }

    const headers = getRequestHeaders({ ...options.headers }, options.body);
    const method = options.method || 'GET';
    const data = getRequestData(options.body);

    const response = await api({
      url: cleanedUrl,
      method,
      headers,
      data,
    });

    const result: ApiResponse<T> = response.data;

    if (result.status === 1) {
      return result.data as T;
    } else {
      throw new Error(result.message || 'API Error');
    }
  } catch (error: any) {
    if (error.response && error.response.status === 401) {
      const newToken = await refreshAccessToken();
      if (newToken) return fetchData<T>(cleanedUrl, options);
      redirectToLogin();
      return new Promise<T>(() => {});
    }
    console.error('fetchData failed:', error);
    throw error;
  }
}

/**
 * High-level fetch wrapper for Agent API endpoints (uses AgentResponse structure)
 */
export async function fetchAgentData<T>(url: string, options: any = {}): Promise<T> {
  const cleanedUrl = url.replace(/\/app\/\/app\//g, '/app/');
  
  try {
    const token = shouldRequireAuth(cleanedUrl) ? await requireAccessToken() : true;
    if (!token) {
      redirectToLogin();
      return new Promise<T>(() => {});
    }

    const headers = getRequestHeaders({ ...options.headers }, options.body);
    const method = options.method || 'GET';
    const data = getRequestData(options.body);

    const response = await api({
      url: cleanedUrl,
      method,
      headers,
      data,
    });

    const result = response.data; // Expected to be AgentResponse<T>

    if (result.success === true) {
      return result.data as T;
    } else {
      throw new Error(result.message || 'Agent Error');
    }
  } catch (error: any) {
    if (error.response && error.response.status === 401) {
      const newToken = await refreshAccessToken();
      if (newToken) return fetchAgentData<T>(cleanedUrl, options);
      redirectToLogin();
      return new Promise<T>(() => {});
    }
    console.error('fetchAgentData failed:', error);
    throw error;
  }
}
