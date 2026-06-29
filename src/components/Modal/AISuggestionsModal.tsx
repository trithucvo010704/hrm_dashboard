import React, { useEffect, useState } from 'react';

interface AISuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AISuggestionsModal({ isOpen, onClose }: AISuggestionsModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
    } else {
      setTimeout(() => setMounted(false), 300); // Wait for transition
    }
  }, [isOpen]);

  if (!isOpen && !mounted) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-[#0d1c2f]/20 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
      <div 
        className={`glass-panel bg-white/70 border border-white/20 shadow-2xl rounded-[32px] w-full max-w-lg overflow-hidden flex flex-col relative transform transition-all duration-300 ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}
      >
        {/* Scan Line Effect */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#10B981] to-transparent animate-[scan_3s_linear_infinite]" />

        {/* Modal Header */}
        <div className="px-8 pt-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#006c49]/10 p-2 rounded-xl animate-[pulse-green_2s_cubic-bezier(0.4,0,0.6,1)_infinite]">
              <span className="material-symbols-outlined text-[#006c49]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
            </div>
            <h2 className="font-semibold text-2xl text-[#0d1c2f]">Gợi ý từ AI</h2>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#e6eeff] text-[#0d1c2f] hover:bg-[#d5e3fd] transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-8 pb-10 space-y-4 max-h-[716px] overflow-y-auto custom-scrollbar">
          {/* Action Card 1 */}
          <div className="group bg-white/40 border border-white/30 rounded-2xl p-5 flex items-start gap-4 hover:bg-white/60 transition-all duration-300 hover:shadow-lg backdrop-blur-md animate-in slide-in-from-bottom-2 duration-500">
            <div className="w-10 h-10 rounded-full bg-[#6cf8bb]/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[#006c49]" style={{ fontVariationSettings: "'FILL' 1" }}>person_search</span>
            </div>
            <div className="flex-1 space-y-3">
              <p className="text-base text-[#0d1c2f] leading-tight">
                Bạn có <span className="font-bold text-[#f97316]">5 ứng viên</span> chờ duyệt cho các vị trí mới nhất.
              </p>
              <button className="bg-[#f97316] text-white text-sm font-semibold px-6 py-2 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-300">
                Duyệt ngay
              </button>
            </div>
          </div>

          {/* Action Card 2 */}
          <div className="group bg-white/40 border border-white/30 rounded-2xl p-5 flex items-start gap-4 hover:bg-white/60 transition-all duration-300 hover:shadow-lg backdrop-blur-md animate-in slide-in-from-bottom-2 duration-500 delay-100 fill-mode-both">
            <div className="w-10 h-10 rounded-full bg-[#6cf8bb]/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[#006c49]" style={{ fontVariationSettings: "'FILL' 1" }}>timer_off</span>
            </div>
            <div className="flex-1 space-y-3">
              <p className="text-base text-[#0d1c2f] leading-tight">
                Tin tuyển dụng <span className="font-bold">Job Frontend Dev</span> sắp hết hạn trong 24h tới.
              </p>
              <button className="bg-[#f97316] text-white text-sm font-semibold px-6 py-2 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-300">
                Gia hạn
              </button>
            </div>
          </div>

          {/* Action Card 3 */}
          <div className="group bg-white/40 border border-white/30 rounded-2xl p-5 flex items-start gap-4 hover:bg-white/60 transition-all duration-300 hover:shadow-lg backdrop-blur-md animate-in slide-in-from-bottom-2 duration-500 delay-200 fill-mode-both">
            <div className="w-10 h-10 rounded-full bg-[#6cf8bb]/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[#006c49]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            </div>
            <div className="flex-1 space-y-3">
              <p className="text-base text-[#0d1c2f] leading-tight">
                AI phát hiện <span className="font-bold text-[#006c49]">3 hồ sơ</span> có kỹ năng cực kỳ phù hợp cho Backend Dev.
              </p>
              <button className="bg-[#f97316] text-white text-sm font-semibold px-6 py-2 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-300">
                Xem hồ sơ
              </button>
            </div>
          </div>

          {/* Subtle Info */}
          <div className="pt-4 border-t border-white/20 flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[#64748B] text-sm">verified_user</span>
            <p className="text-xs font-medium text-[#64748B]">Các gợi ý được tối ưu hóa dựa trên lịch sử tuyển dụng của bạn</p>
          </div>
        </div>
      </div>
    </div>
  );
}
