"use client";
import { useEffect } from 'react';
import { useSSE } from '@/hooks/useSSE';

export function SSENotifier() {
  const { notifications } = useSSE();

  useEffect(() => {
    if (notifications.length > 0) {
      const latest = notifications[0];
      // In a real app, use a toast library like react-toastify or sonner
      // For now, we use a simple native notification if supported, or console log
      console.log('🔔 [SSE Notification]', latest.title, latest.message);
      
      // We can dispatch a global event so other components (like AiChatAssistant) can react
      window.dispatchEvent(new CustomEvent('app-notification', { detail: latest }));
    }
  }, [notifications]);

  return null; // This is a logic-only component
}
