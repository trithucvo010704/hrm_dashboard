"use client";

import React, { useCallback, useState } from "react";
import { RefreshCw } from "lucide-react";
import ThreadList from "@/components/Inbox/ThreadList";
import ChatDetail from "@/components/Inbox/ChatDetail";
import { SocialService } from "@/lib/services/social.service";
import { SocialInteraction } from "@/lib/types/social";

export default function UnifiedInboxPage() {
  const [interactions, setInteractions] = useState<SocialInteraction[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeInteraction = interactions.find(i => i.id === activeId) || null;

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const response = await SocialService.getInteractions({ page: 0, size: 50 });
      setInteractions(response);
      setActiveId((current) => current && response.some((item) => item.id === current) ? current : response[0]?.id ?? null);
    } catch (err) {
      console.error(err);
      setError('Không tải được hội thoại social.');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      
      {/* Top Header */}
      <header className="h-[64px] border-b border-slate-200 bg-white/70 backdrop-blur-md flex justify-between items-center px-6 shrink-0 z-10">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Unified Inbox</h2>
          <p className="text-sm text-slate-500">Quản lý tin nhắn từ tất cả các kênh (Facebook, Zalo, Web)</p>
        </div>
        
        <button 
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#f97316]' : ''}`} />
          Làm mới
        </button>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden p-6 gap-6">
        <div className="flex-1 flex bg-white/60 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-0">
          <ThreadList
            interactions={interactions}
            activeId={activeId} 
            onSelect={setActiveId} 
          />
          {error ? (
            <div className="flex-1 flex items-center justify-center text-error font-semibold">{error}</div>
          ) : interactions.length === 0 && !isRefreshing ? (
            <div className="flex-1 flex items-center justify-center text-slate-400">Chưa có hội thoại social.</div>
          ) : (
            <ChatDetail interaction={activeInteraction} />
          )}
        </div>
      </div>
      
    </div>
  );
}
