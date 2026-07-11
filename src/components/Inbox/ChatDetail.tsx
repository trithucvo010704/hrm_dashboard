import React from "react";
import { ArrowLeft, ArrowRight, Bot, CheckCircle, Loader2, User } from "lucide-react";
import { InteractionMessage, SocialInteraction } from "@/lib/types/social";
import { format } from "date-fns";

interface ChatDetailProps {
  interaction: SocialInteraction;
  messages: InteractionMessage[];
  draft: string;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
}

export default function ChatDetail({
  interaction, messages, draft, isLoading, isSending, error,
  onDraftChange, onSend, onBack,
}: ChatDetailProps) {
  const displayName = interaction.userName || interaction.guestName || 'Ứng viên';
  const sourceLabel = interaction.source === 'WEB_QA' ? 'Web Q&A' : 'Bình luận Fanpage';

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
                {isHr && message.deliveryStatus !== 'SENT' && (
                  <p className={`mt-1 text-xs font-semibold ${message.deliveryStatus === 'FAILED' ? 'text-red-700' : 'text-slate-500'}`}>
                    {message.deliveryStatus === 'FAILED' ? 'Gửi ra kênh thất bại' : 'Chỉ lưu nội bộ'}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <footer className="shrink-0 border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4">
        {error && <p role="alert" className="mb-2 text-sm font-semibold text-red-700">{error}</p>}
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
