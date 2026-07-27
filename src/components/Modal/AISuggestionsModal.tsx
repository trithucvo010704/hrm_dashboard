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
        {/* Modal Header */}
        <div className="px-8 pt-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#006c49]/10 p-2 rounded-xl">
              <span className="material-symbols-outlined text-[#006c49]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
            </div>
            <h2 className="font-semibold text-2xl text-[#0d1c2f]">Gợi ý từ AI</h2>
          </div>
          <button 
            onClick={onClose}
            type="button"
            aria-label="Đóng gợi ý AI"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#e6eeff] text-[#0d1c2f] hover:bg-[#d5e3fd] transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-8 pb-10">
          <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-700" aria-hidden="true">info</span>
              <div>
                <h3 className="font-bold text-amber-950">Chưa có nguồn gợi ý AI</h3>
                <p className="mt-2 text-sm leading-6 text-amber-900">
                  Dashboard hiện chưa có API trả về gợi ý vận hành theo dữ liệu tuyển dụng.
                  Không có ứng viên, thời hạn hay mức độ phù hợp nào được suy đoán trên màn hình này.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
