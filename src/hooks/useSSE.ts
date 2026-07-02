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
    const controller = new AbortController();

    async function connect() {
      const response = await fetch(baseUrl + endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`SSE connection failed: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (!controller.signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const dataLine = rawEvent
            .split('\n')
            .find((line) => line.startsWith('data:'));
          if (!dataLine) continue;
          try {
            const data = JSON.parse(dataLine.replace(/^data:\s*/, ''));
            setNotifications((prev) => [data, ...prev]);
            window.dispatchEvent(new CustomEvent('sse-notification', { detail: data }));
          } catch (err) {
            console.error('Failed to parse SSE message', err);
          }
        }
      }
    }

    connect().catch((err) => {
      if (!controller.signal.aborted) {
        console.warn('SSE disconnected', err);
      }
    });

    return () => {
      controller.abort();
    };
  }, [endpoint]);

  return { notifications, error: null as Event | null };
}
