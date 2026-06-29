import { useEffect, useState } from 'react';
import { getStoredToken } from '@/lib/auth';

export interface SseNotification {
  id?: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt?: string;
}

export function useSSE(endpoint: string = '/base/notifications/stream') {
  const [notifications, setNotifications] = useState<SseNotification[]>([]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
    // Append token as query parameter because EventSource doesn't support Authorization headers
    const url = new URL(baseUrl + endpoint);
    url.searchParams.append('token', token);

    const eventSource = new EventSource(url.toString());

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setNotifications((prev) => [data, ...prev]);
        // Trigger a custom event for global toasts if needed
        window.dispatchEvent(new CustomEvent('sse-notification', { detail: data }));
      } catch (err) {
        console.error('Failed to parse SSE message', err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn('SSE disconnected, browser will auto-reconnect...', err);
      // Removed eventSource.close() so the browser handles reconnection automatically.
      // Removed setError(err) to avoid red overlay for normal timeouts.
    };

    return () => {
      eventSource.close();
    };
  }, [endpoint]);

  return { notifications, error: null as Event | null };
}
