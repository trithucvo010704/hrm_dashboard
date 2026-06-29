import React from "react";
import { Bot, User, CheckCircle, ArrowRight, CornerDownRight } from "lucide-react";
import { SocialInteraction } from "@/lib/types/social";
import { format } from "date-fns";

interface ChatDetailProps {
  interaction: SocialInteraction | null;
}

export default function ChatDetail({ interaction }: ChatDetailProps) {
  if (!interaction) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white/40 text-slate-400">
        <Bot className="w-16 h-16 mb-4 text-slate-200" />
        <p>Chọn một hội thoại để xem chi tiết</p>
      </div>
    );
  }

  const displayName = interaction.userName || interaction.guestName || 'Ứng viên';
  const aiContent = interaction.aiResponse || interaction.aiReply;
  const updatedAt = interaction.updatedAt || interaction.createdAt;

  return (
    <div className="flex-1 flex flex-col bg-white/60 h-full overflow-hidden relative">
      {/* Chat Header */}
      <div className="h-[72px] border-b border-slate-200 px-6 flex items-center justify-between bg-white/40 shrink-0">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">{displayName}</h3>
          <p className="text-xs text-slate-500 flex items-center gap-2">
            Nguồn: {interaction.source} • ID: {interaction.sourceId}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 text-xs font-bold rounded-full flex items-center gap-1 ${interaction.isHandled ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            <CheckCircle className="w-4 h-4" /> 
            {interaction.isHandled ? 'AI Đã Trả Lời' : 'Chờ Xử Lý'}
          </span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* User Message */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-bold text-slate-800">{displayName}</span>
              <span className="text-xs text-slate-400">{format(new Date(interaction.createdAt), 'dd/MM/yyyy HH:mm')}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm inline-block max-w-[80%]">
              <p className="text-sm text-slate-700">{interaction.content}</p>
            </div>
            {interaction.intentSummary && (
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <CornerDownRight className="w-4 h-4" />
                <span className="bg-slate-100 px-2 py-1 rounded-md">Phân tích ý định: <strong>{interaction.intentSummary}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* AI Response */}
        {aiContent && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-[#f97316]/10 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-[#f97316]" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-bold text-slate-800">VTT Bot AI</span>
                <span className="text-xs text-slate-400">{format(new Date(updatedAt), 'dd/MM/yyyy HH:mm')}</span>
              </div>
              <div className="bg-[#f97316]/5 p-4 rounded-2xl rounded-tl-none border border-[#f97316]/20 shadow-sm inline-block max-w-[80%]">
                <p className="text-sm text-slate-800 leading-relaxed">{aiContent}</p>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Manual Reply Box (Bottom) */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <div className="relative">
          <textarea 
            id="chat-reply"
            name="chat-reply"
            placeholder={interaction.isHandled ? "Thêm phản hồi của bạn..." : "Nhập phản hồi thủ công..."}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30 resize-none h-[60px]"
          ></textarea>
          <button className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#f97316] text-white rounded-lg flex items-center justify-center hover:bg-[#ea580c] transition-colors">
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
