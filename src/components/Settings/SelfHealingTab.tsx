import React, { useState } from "react";
import { Shield, Zap, RefreshCw, CheckCircle, AlertTriangle, Server } from "lucide-react";

export default function SelfHealingTab() {
  const [isHealing, setIsHealing] = useState(false);
  const [healLogs, setHealLogs] = useState<string[]>([]);

  const handleRunSelfHealing = () => {
    setIsHealing(true);
    setHealLogs(["[SYSTEM] Bắt đầu rà quét trạng thái Agent..."]);
    
    setTimeout(() => setHealLogs(prev => [...prev, "[OK] SocialMonitor: Đang hoạt động bình thường."]), 800);
    setTimeout(() => setHealLogs(prev => [...prev, "[OK] SocialPoster: ChromeDriver phiên bản tương thích."]), 1600);
    setTimeout(() => setHealLogs(prev => [...prev, "[WARNING] JDReviewer: Tỷ lệ lỗi 15% trong 1h qua (Token limit)."]), 2400);
    setTimeout(() => setHealLogs(prev => [...prev, "[HEALING] Tự động chuyển đổi Fallback -> Google Gemini."]), 3200);
    setTimeout(() => {
      setHealLogs(prev => [...prev, "[SYSTEM] Quy trình Self-Healing hoàn tất. Khôi phục 1 Agent."]);
      setIsHealing(false);
    }, 4500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-6 h-6 text-green-600" /> Self-Healing Vault
          </h3>
          <p className="text-sm text-slate-500 mt-1">Giám sát và tự động phục hồi Agent khi gặp sự cố, lỗi rate-limit hoặc API down.</p>
        </div>
        <button 
          onClick={handleRunSelfHealing}
          disabled={isHealing}
          className="px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
        >
          {isHealing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
          Chạy quét ngay
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500 uppercase font-semibold">Tình trạng hệ thống</p>
          <p className="text-xl font-bold text-green-600 mt-1 flex items-center gap-1"><CheckCircle className="w-5 h-5"/> HEALTHY</p>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500 uppercase font-semibold">Lần phục hồi cuối</p>
          <p className="text-xl font-bold text-slate-800 mt-1">2 giờ trước</p>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500 uppercase font-semibold">Sự cố trong 24h</p>
          <p className="text-xl font-bold text-[#f97316] mt-1 flex items-center gap-1"><AlertTriangle className="w-5 h-5"/> 3</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-inner">
        <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center gap-2">
          <Server className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-mono text-slate-300">System Logs & Healing Monitor</span>
        </div>
        <div className="p-4 h-[300px] overflow-y-auto font-mono text-xs text-green-400 space-y-2 custom-scrollbar">
          {healLogs.length === 0 ? (
            <div className="text-slate-500">Chưa có logs. Bấm &quot;Chạy quét ngay&quot; để kiểm tra.</div>
          ) : (
            healLogs.map((log, index) => (
              <div key={index} className={`${log.includes('[WARNING]') ? 'text-yellow-400' : log.includes('[HEALING]') ? 'text-[#f97316]' : 'text-green-400'}`}>
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
