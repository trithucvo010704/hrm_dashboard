"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import ThreadList from "@/components/Inbox/ThreadList";
import ChatDetail from "@/components/Inbox/ChatDetail";
import { SocialService } from "@/lib/services/social.service";
import { InteractionMessage, SocialInteraction } from "@/lib/types/social";

const SERVER_PAGE_SIZE = 20;
const INBOX_PAGE_SIZE = 20;
const SUPPORTED_SOURCES = new Set([
  'WEB_QA',
  'FACEBOOK_COMMENT',
  'FACEBOOK_GROUP_COMMENT',
  'FACEBOOK_PAGE_COMMENT',
]);

export default function UnifiedInboxPage() {
  const [interactions, setInteractions] = useState<SocialInteraction[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, InteractionMessage[]>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMessageId, setLoadingMessageId] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [retryingMessageId, setRetryingMessageId] = useState<string | null>(null);
  const [refreshingSuggestionId, setRefreshingSuggestionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeInteraction = interactions.find((item) => item.id === activeId) ?? null;
  const pageCount = Math.ceil(interactions.length / INBOX_PAGE_SIZE);
  const visibleInteractions = interactions.slice(page * INBOX_PAGE_SIZE, (page + 1) * INBOX_PAGE_SIZE);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const response = await SocialService.getAllInteractions({ size: SERVER_PAGE_SIZE });
      const supported = response.filter((item) => SUPPORTED_SOURCES.has(item.source));
      setInteractions(supported);
      setPage((current) => Math.min(current, Math.max(0, Math.ceil(supported.length / INBOX_PAGE_SIZE) - 1)));
      setActiveId((current) => current && supported.some((item) => item.id === current) ? current : null);
    } catch (refreshError) {
      console.error(refreshError);
      setError('Không tải được hội thoại. Vui lòng thử lại.');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const loadMessages = useCallback(async (interactionId: string) => {
    setLoadingMessageId(interactionId);
    setError(null);
    try {
      const response = await SocialService.getInteractionMessages(interactionId);
      setMessages((current) => ({ ...current, [interactionId]: response }));
    } catch (loadError) {
      console.error(loadError);
      setError('Không tải được nội dung hội thoại.');
    } finally {
      setLoadingMessageId((current) => current === interactionId ? null : current);
    }
  }, []);

  useEffect(() => { void handleRefresh(); }, [handleRefresh]);
  useEffect(() => { if (activeId) void loadMessages(activeId); }, [activeId, loadMessages]);

  useEffect(() => {
    const pollTimer = window.setInterval(() => {
      void handleRefresh();
      if (activeId) void loadMessages(activeId);
    }, 15_000);
    return () => window.clearInterval(pollTimer);
  }, [activeId, handleRefresh, loadMessages]);

  useEffect(() => {
    const onSseNotification = () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(() => {
        void handleRefresh();
        if (activeId) void loadMessages(activeId);
      }, 300);
    };
    window.addEventListener('sse-notification', onSseNotification);
    return () => {
      window.removeEventListener('sse-notification', onSseNotification);
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    };
  }, [activeId, handleRefresh, loadMessages]);

  const handleSend = async () => {
    if (!activeId || sendingId) return;
    const content = drafts[activeId]?.trim();
    if (!content) return;
    setSendingId(activeId);
    setError(null);
    try {
      const clientRequestId = globalThis.crypto?.randomUUID?.() ?? `${activeId}-${Date.now()}`;
      const message = await SocialService.replyToInteraction(activeId, content, clientRequestId);
      setMessages((current) => ({ ...current, [activeId]: [...(current[activeId] ?? []), message] }));
      setDrafts((current) => ({ ...current, [activeId]: '' }));
    } catch (sendError) {
      console.error(sendError);
      setError('Không gửi được phản hồi. Nội dung nháp vẫn được giữ lại.');
    } finally {
      setSendingId(null);
    }
  };

  const handleRetry = async (messageId: string) => {
    if (!activeId || retryingMessageId) return;
    setRetryingMessageId(messageId);
    setError(null);
    try {
      const updated = await SocialService.retryInteractionReply(activeId, messageId);
      setMessages((current) => ({
        ...current,
        [activeId]: (current[activeId] ?? []).map((message) =>
          message.id === messageId ? updated : message),
      }));
    } catch (retryError) {
      console.error(retryError);
      setError('Không thể đưa phản hồi vào lại hàng đợi Worker.');
    } finally {
      setRetryingMessageId(null);
    }
  };

  const handleRefreshSuggestion = async () => {
    if (!activeId || refreshingSuggestionId) return;
    setRefreshingSuggestionId(activeId);
    setError(null);
    try {
      const reply = await SocialService.refreshApplicationReply(activeId);
      setInteractions((current) => current.map((item) => item.id === activeId ? { ...item, aiResponse: reply } : item));
      setDrafts((current) => ({ ...current, [activeId]: reply }));
    } catch (refreshError) {
      console.error(refreshError);
      setError('Không thể tạo lại link ứng tuyển. Hãy kiểm tra trạng thái Public và hạn nộp của Job.');
    } finally {
      setRefreshingSuggestionId(null);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col bg-slate-50">
      <header className="z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/70 px-4 py-3 backdrop-blur-md sm:px-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inbox tuyển dụng</h1>
          <p className="text-sm text-slate-500">Web Q&amp;A và bình luận trên bài Campaign Facebook</p>
        </div>
        <button type="button" onClick={() => void handleRefresh()} disabled={isRefreshing} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-60">
          <RefreshCw className={`size-4 ${isRefreshing ? 'animate-spin text-orange-700' : ''}`} /> Làm mới
        </button>
      </header>

      <main className="flex-1 p-3 sm:p-6">
        <div className="flex h-[calc(100dvh-150px)] min-h-[560px] overflow-hidden rounded-2xl border border-slate-200 bg-white/60 shadow-sm backdrop-blur-md">
          <div className={`${activeId ? 'hidden md:flex' : 'flex'} h-full w-full md:w-auto`}>
            <ThreadList
              interactions={visibleInteractions}
              total={interactions.length}
              page={page}
              pageCount={pageCount}
              activeId={activeId}
              onSelect={setActiveId}
              onPageChange={setPage}
            />
          </div>
          {activeInteraction ? (
            <div className={`${activeId ? 'flex' : 'hidden md:flex'} min-w-0 flex-1`}>
              <ChatDetail
                interaction={activeInteraction}
                messages={messages[activeInteraction.id] ?? []}
                draft={drafts[activeInteraction.id] ?? ''}
                isLoading={loadingMessageId === activeInteraction.id}
                isSending={sendingId === activeInteraction.id}
                retryingMessageId={retryingMessageId}
                isRefreshingSuggestion={refreshingSuggestionId === activeInteraction.id}
                error={error}
                onDraftChange={(value) => setDrafts((current) => ({ ...current, [activeInteraction.id]: value }))}
                onSend={() => void handleSend()}
                onRetry={(messageId) => void handleRetry(messageId)}
                onRefreshSuggestion={() => void handleRefreshSuggestion()}
                onBack={() => setActiveId(null)}
              />
            </div>
          ) : (
            <div className="hidden flex-1 items-center justify-center p-6 text-center text-slate-400 md:flex">
              {error ?? (interactions.length === 0 && !isRefreshing ? 'Chưa có hội thoại Web Q&A hoặc Fanpage.' : 'Chọn một hội thoại để xem chi tiết.')}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
