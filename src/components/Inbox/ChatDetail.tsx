import React from "react";
import { ArrowLeft, ArrowRight, Bot, CheckCircle, Loader2, RotateCcw, User } from "lucide-react";
import { InteractionMessage, SocialInteraction } from "@/lib/types/social";
import { format } from "date-fns";

interface ChatDetailProps {
  interaction: SocialInteraction;
  messages: InteractionMessage[];
  draft: string;
  isLoading: boolean;
  isSending: boolean;
  retryingMessageId: string | null;
  isRefreshingSuggestion: boolean;
  error: string | null;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onRetry: (messageId: string) => void;
  onRefreshSuggestion: () => void;
  onBack: () => void;
}

export default function ChatDetail({
  interaction, messages, draft, isLoading, isSending, retryingMessageId, isRefreshingSuggestion, error,
  onDraftChange, onSend, onRetry, onRefreshSuggestion, onBack,
}: ChatDetailProps) {
  const displayName = interaction.userName || interaction.guestName || 'Ứng viên';
  const sourceLabel = interaction.source === 'WEB_QA'
    ? 'Web Q&A'
    : interaction.source === 'FACEBOOK_PAGE_COMMENT'
      ? 'Bình luận Fanpage · gửi qua Graph API'
      : 'Bình luận Facebook Group · gửi qua Worker';
  const classification = interaction.classification ?? interaction.intentSummary;
  const suggestedReply = interaction.aiReply ?? interaction.aiResponse;

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white/60" aria-label={`Hội thoại với ${displayName}`}>
      <header className="flex min-h-[72px] shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/40 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" onClick={onBack} aria-label="Quay lại danh sách hội thoại" className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-slate-100 md:hidden">
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-slate-800">{displayName}</h3>
            <p className="truncate text-xs text-slate-500">{sourceLabel}{interaction.jobTitle ? ` • ${interaction.jobTitle}` : ''}</p>
          </div>
        </div>
        <span className="hidden shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 sm:flex">
          <CheckCircle className="size-4" /> Có AI hỗ trợ
        </span>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-4 sm:p-6" aria-live="polite">
        {isLoading ? (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="size-5 animate-spin" /> Đang tải hội thoại...</div>
        ) : messages.map((message) => {
          const isHr = message.actorType === 'HR';
          const isAi = message.actorType === 'AI';
          return (
            <article key={message.id} className={`flex min-w-0 gap-3 ${isHr ? 'flex-row-reverse' : ''}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${isHr ? 'bg-slate-800 text-white' : isAi ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                {isAi ? <Bot className="size-4" /> : <User className="size-4" />}
              </span>
              <div className={`min-w-0 max-w-[85%] ${isHr ? 'text-right' : ''}`}>
                <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <strong className="text-slate-700">{isHr ? 'HR' : isAi ? 'VTT Bot AI' : displayName}</strong>
                  {message.createdAt && format(new Date(message.createdAt), 'dd/MM/yyyy HH:mm')}
                </div>
                <div className={`rounded-2xl border p-3 text-left text-sm leading-relaxed shadow-sm [overflow-wrap:anywhere] ${isHr ? 'border-orange-200 bg-orange-50' : 'border-slate-200 bg-white'}`}>
                  {message.content}
                </div>
                {isHr && (
                  <div className={`mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold ${message.deliveryStatus === 'FAILED' ? 'text-red-700' : message.deliveryStatus === 'SENT' ? 'text-emerald-700' : message.deliveryStatus === 'VERIFYING' ? 'text-amber-700' : 'text-slate-500'}`}>
                    <span>
                      {message.deliveryStatus === 'PENDING' && 'Đang chờ Worker gửi lên Facebook'}
                      {message.deliveryStatus === 'VERIFYING' && 'Worker đang xác minh reply đã xuất hiện · tạm khóa gửi lại để tránh trùng'}
                      {message.deliveryStatus === 'SENT' && 'Đã gửi ra kênh'}
                      {message.deliveryStatus === 'FAILED' && `Gửi thất bại${message.providerError ? `: ${message.providerError}` : ''}`}
                      {message.deliveryStatus === 'INTERNAL_ONLY' && 'Chỉ lưu nội bộ'}
                    </span>
                    {message.deliveryStatus === 'FAILED' && (
                      <button
                        type="button"
                        onClick={() => onRetry(message.id)}
                        disabled={retryingMessageId !== null}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        {retryingMessageId === message.id ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
                        Thử gửi lại
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <footer className="shrink-0 border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4">
        {error && <p role="alert" className="mb-2 text-sm font-semibold text-red-700">{error}</p>}
        {(classification || suggestedReply) && (
          <div className="mb-3 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-orange-800">AI gợi ý · {classification ?? 'Cần HR xem'}</p>
              <div className="flex flex-wrap gap-2">
                {classification === 'APPLICATION_INTENT' && <button type="button" onClick={onRefreshSuggestion} disabled={isRefreshingSuggestion} className="min-h-9 rounded-lg border border-blue-200 bg-white px-3 text-xs font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50">{isRefreshingSuggestion ? 'Đang tạo lại…' : 'Tạo lại link ứng tuyển'}</button>}
                {suggestedReply && <button type="button" onClick={() => onDraftChange(suggestedReply)} className="min-h-9 rounded-lg border border-orange-300 bg-white px-3 text-xs font-bold text-orange-800 hover:bg-orange-100">Dùng bản nháp</button>}
              </div>
            </div>
            {suggestedReply && <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{suggestedReply}</p>}
          </div>
        )}
        <div className="relative">
          <label htmlFor="chat-reply" className="sr-only">Nội dung phản hồi</label>
          <textarea
            id="chat-reply"
            name="chat-reply"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                onSend();
              }
            }}
            placeholder="Nhập phản hồi... (Ctrl/⌘ + Enter để gửi)"
            className="h-[72px] w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-orange-700/30"
          />
          <button type="button" onClick={onSend} disabled={isSending || !draft.trim()} aria-label="Gửi phản hồi" className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg bg-orange-700 text-white transition-colors hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-50">
            {isSending ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
          </button>
        </div>
      </footer>
    </section>
  );
}
