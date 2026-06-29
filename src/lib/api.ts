/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import { getStoredToken, redirectToLogin } from './auth';
import { ApiResponse } from './types/common';
import { getDashboardMockResponse } from '@/mocks/mock-response-registry';

// Create a unified Axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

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
  (error) => {
    if (error.response && error.response.status === 401) {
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

  const token = getStoredToken();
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
      redirectToLogin();
      return new Promise<T>(() => {});
    }
    console.error('fetchAgentData failed:', error);
    throw error;
  }
}
