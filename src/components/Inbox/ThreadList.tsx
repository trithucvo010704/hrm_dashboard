import React, { useMemo, useState } from "react";
import { Search, Globe, MessagesSquare, CheckCircle, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { SocialInteraction } from "@/lib/types/social";

interface ThreadListProps {
  interactions: SocialInteraction[];
  total: number;
  page: number;
  pageCount: number;
  activeId: string | null;
  onSelect: (id: string) => void;
  onPageChange: (page: number) => void;
}

export default function ThreadList({ interactions, total, page, pageCount, activeId, onSelect, onPageChange }: ThreadListProps) {
  const [query, setQuery] = useState('');
  const filteredInteractions = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('vi-VN');
    if (!normalized) return interactions;
    return interactions.filter((item) =>
      [item.userName, item.guestName, item.content, item.jobTitle]
        .filter(Boolean)
        .some((value) => value!.toLocaleLowerCase('vi-VN').includes(normalized)));
  }, [interactions, query]);

  return (
    <aside className="flex h-full w-full shrink-0 flex-col overflow-hidden bg-white/40 md:w-[320px] md:border-r md:border-slate-200">
      <div className="p-4 border-b border-slate-200">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="font-bold text-slate-800 text-lg">Hội thoại AI</h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{total}</span>
        </div>
        <div className="relative">
          <input 
            id="search-messages"
            name="search-messages"
            type="text" 
            placeholder="Tìm trong trang này..."
            aria-label="Tìm kiếm hội thoại"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {filteredInteractions.map((interaction) => {
          const displayName = interaction.userName || interaction.guestName || 'Ứng viên';
          const handled = interaction.handled ?? interaction.isHandled ?? false;
          const classification = interaction.classification ?? interaction.intentSummary;
          return (
          <button 
            type="button"
            key={interaction.id}
            onClick={() => onSelect(interaction.id)}
            className={`w-full text-left p-3 rounded-xl transition-colors flex items-start gap-3 ${activeId === interaction.id ? 'bg-[#f97316]/10 border border-[#f97316]/20' : 'hover:bg-white/60 border border-transparent'}`}
          >
            <div className="shrink-0 pt-1">
              {interaction.source.includes("FACEBOOK") ? (
                <Globe className="w-8 h-8 text-blue-600 bg-blue-100 p-1.5 rounded-full" />
              ) : (
                <MessagesSquare className="w-8 h-8 text-emerald-600 bg-emerald-100 p-1.5 rounded-full" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-sm text-slate-800 truncate">{displayName}</span>
                <span className="text-[10px] text-slate-400 shrink-0">{new Date(interaction.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>
              <p className="text-xs text-slate-500 truncate mb-2">{interaction.content}</p>
              
              <div className="flex items-center gap-1">
                {handled ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" /> AI Handled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" /> Cần phản hồi
                  </span>
                )}
                {classification && (
                  <span className="inline-flex items-center text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full truncate max-w-[100px]">
                    {classification}
                  </span>
                )}
              </div>
            </div>
          </button>
        )})}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white/70 p-3">
        <button
          type="button"
          aria-label="Trang hội thoại trước"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold text-slate-500">
          Trang {pageCount === 0 ? 0 : page + 1}/{pageCount}
        </span>
        <button
          type="button"
          aria-label="Trang hội thoại sau"
          disabled={pageCount === 0 || page >= pageCount - 1}
          onClick={() => onPageChange(page + 1)}
          className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
