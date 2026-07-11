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
  const [connectionState, setConnectionState] = useState<'idle' | 'connecting' | 'connected' | 'reconnecting'>('idle');

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
    const controller = new AbortController();

    async function connectOnce() {
      setConnectionState('connecting');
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
      setConnectionState('connected');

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
          const payload = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.replace(/^data:\s*/, ''))
            .join('\n')
            .trim();
          if (!payload || (!payload.startsWith('{') && !payload.startsWith('['))) continue;
          try {
            const data = JSON.parse(payload);
            setNotifications((prev) => [data, ...prev]);
            window.dispatchEvent(new CustomEvent('sse-notification', { detail: data }));
          } catch (err) {
            console.warn('Ignored malformed SSE payload', err);
          }
        }
      }
    }

    async function connectWithRetry() {
      let retryDelay = 1_000;
      while (!controller.signal.aborted) {
        try {
          await connectOnce();
          retryDelay = 1_000;
        } catch (err) {
          if (controller.signal.aborted) return;
          console.warn('SSE disconnected', err);
        }
        if (controller.signal.aborted) return;
        setConnectionState('reconnecting');
        await new Promise<void>((resolve) => {
          const timeout = window.setTimeout(resolve, retryDelay);
          controller.signal.addEventListener('abort', () => {
            window.clearTimeout(timeout);
            resolve();
          }, { once: true });
        });
        retryDelay = Math.min(retryDelay * 2, 30_000);
      }
    }

    void connectWithRetry();

    return () => {
      controller.abort();
    };
  }, [endpoint]);

  return { notifications, connectionState, error: null as Event | null };
}
