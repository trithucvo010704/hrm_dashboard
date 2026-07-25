"use client";

import React, { useState, useEffect } from 'react';
import { AiService } from '@/lib/services/ai.service';
import { JdGenerateResponse } from '@/lib/types/agent';
import { CreateJobRequest } from '@/lib/types/job';
import { SseNotification } from '@/hooks/useSSE';
import { formatSalaryRange } from '@/lib/formatters/salary';

interface AiChatAssistantProps {
  currentData?: CreateJobRequest;
  onAiSuccess?: (data: JdGenerateResponse) => void;
}

export function AiChatAssistant({ currentData, onAiSuccess }: AiChatAssistantProps) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Tôi đã khởi tạo bản thảo dựa trên thông tin bạn cung cấp. Tôi sẽ tập trung vào các năng lực cấp cao và khả năng lãnh đạo kỹ thuật trong quy trình ML. Bạn có muốn làm nổi bật đặc quyền nào không?',
    },
    {
      id: 2,
      sender: 'user',
      text: 'Hãy làm nổi bật văn hóa hybrid, ngân sách học tập 10 triệu VNĐ/năm và cơ hội làm sản phẩm AI thật.',
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Lắng nghe global SSE notification để cập nhật UI nếu cần
  useEffect(() => {
    const handleSse = (e: Event) => {
      const customEvent = e as CustomEvent<SseNotification>;
      const data = customEvent.detail;
      // Nếu có thông báo liên quan đến AI JD
      if (data && data.title && data.title.includes('AI JD Writer')) {
        // Do something when background task finishes, if we used async generation
      }
    };
    window.addEventListener('app-notification', handleSse);
    return () => window.removeEventListener('app-notification', handleSse);
  }, []);

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    
    // Add user message
    const newMsg = { id: Date.now(), sender: 'user', text: inputValue };
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');
    
    setIsTyping(true);
    try {
      // Call Backend AI Agent
      const aiResponse = await AiService.generateJd({
        keyword: currentData?.title || '',
        level: 'Mid-Senior', // Can be parameterized
        jobType: currentData?.workTime || 'Full-time',
        categoryId: currentData?.categoryId,
        additionalRequirements: inputValue, // Send user prompt as additional requirements
        salaryRange: formatSalaryRange(currentData?.salaryFrom, currentData?.salaryTo, currentData?.unit),
        location: currentData?.location,
        language: 'vi'
      });

      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        text: `Đã sinh xong! Tôi đã cập nhật JD cho vị trí "${aiResponse.title}". Hãy xem khung Live Preview bên phải nhé!`
      }]);

      if (onAiSuccess) {
        onAiSuccess(aiResponse);
      }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : String(error);
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        text: `Xin lỗi, có lỗi xảy ra khi kết nối với máy chủ AI: ${errMessage}`
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <section className="col-span-4 border-r border-glass-border bg-[#f8f9ff]/50 backdrop-blur-sm flex flex-col h-full relative">
      {/* Chat Header */}
      <div className="p-4 border-b border-glass-border flex items-center justify-between bg-white/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#006398]/10 flex items-center justify-center relative">
            <span className="absolute w-full h-full rounded-full border-2 border-[#006398]/30 animate-ping"></span>
            <span className="material-symbols-outlined text-[#006398]" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
          </div>
          <div>
            <h3 className="font-bold text-sm text-on-surface">AI Writer (JD Bot)</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-[#006c49] rounded-full"></span>
              <span className="text-[10px] text-[#006c49] font-bold uppercase tracking-wider">Sẵn sàng</span>
            </div>
          </div>
        </div>
        <button className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center transition-colors">
          <span className="material-symbols-outlined text-text-muted text-[20px]">settings</span>
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${msg.sender === 'ai' ? 'bg-[#006398] text-white' : 'bg-primary text-white'}`}>
              <span className="material-symbols-outlined text-sm">
                {msg.sender === 'ai' ? 'auto_awesome' : 'person'}
              </span>
            </div>
            <div className={`p-4 shadow-sm max-w-[85%] text-sm leading-relaxed ${
              msg.sender === 'ai' 
                ? 'bg-white/80 backdrop-blur-md border border-glass-border rounded-2xl rounded-tl-sm' 
                : 'bg-primary/5 border border-primary/20 rounded-2xl rounded-tr-sm text-on-surface'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#006398] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-sm">edit_note</span>
            </div>
            <div className="bg-white/80 backdrop-blur-md border border-[#006398]/30 p-4 rounded-2xl rounded-tl-sm shadow-sm max-w-[85%]">
              <p className="text-sm italic text-[#006398] font-medium flex items-center gap-2">
                <span className="material-symbols-outlined animate-spin text-[16px]">sync</span>
                Đang tổng hợp dữ liệu...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="p-4 bg-white/60 border-t border-glass-border backdrop-blur-md">
        <div className="relative">
          <input 
            className="w-full bg-white border border-glass-border rounded-xl pl-4 pr-12 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#006398]/30 focus:border-[#006398] shadow-sm transition-all" 
            placeholder="Yêu cầu AI tinh chỉnh mô tả..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!currentData?.categoryId || !currentData?.title?.trim() || isTyping}
            className="absolute right-2 top-2 p-1.5 bg-[#006398] text-white rounded-lg hover:scale-105 active:scale-95 transition-all shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </div>
      </div>
    </section>
  );
}
