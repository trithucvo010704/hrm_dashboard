import React from "react";
import { Search, Globe, MessagesSquare, CheckCircle, Clock } from "lucide-react";
import { SocialInteraction } from "@/lib/types/social";

interface ThreadListProps {
  interactions: SocialInteraction[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export default function ThreadList({ interactions, activeId, onSelect }: ThreadListProps) {
  return (
    <aside className="w-[320px] shrink-0 border-r border-slate-200 bg-white/40 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-200">
        <h3 className="font-bold text-slate-800 text-lg mb-4">Hội thoại AI</h3>
        <div className="relative">
          <input 
            id="search-messages"
            name="search-messages"
            type="text" 
            placeholder="Tìm kiếm tin nhắn..." 
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {interactions.map((interaction) => {
          const displayName = interaction.userName || interaction.guestName || 'Ứng viên';
          return (
          <button 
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
                <span className="text-[10px] text-slate-400 shrink-0">10m ago</span>
              </div>
              <p className="text-xs text-slate-500 truncate mb-2">{interaction.content}</p>
              
              <div className="flex items-center gap-1">
                {interaction.isHandled ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" /> AI Handled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" /> Cần phản hồi
                  </span>
                )}
                {interaction.intentSummary && (
                  <span className="inline-flex items-center text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full truncate max-w-[100px]">
                    {interaction.intentSummary}
                  </span>
                )}
              </div>
            </div>
          </button>
        )})}
      </div>
    </aside>
  );
}
