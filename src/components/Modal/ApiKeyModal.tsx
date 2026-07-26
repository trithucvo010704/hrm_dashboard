import React, { useState } from "react";
import { X, EyeOff, Eye, RefreshCw, Save } from "lucide-react";
import { AIProvider } from "@/lib/types";
import { AgentCoreService } from "@/lib/services/agent-core.service";

interface ApiKeyModalProps {
  provider: AIProvider;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

export default function ApiKeyModal({ provider, onClose, onSaved }: ApiKeyModalProps) {
  const [newKey, setNewKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  const handleUpdateKey = async () => {
    setIsUpdating(true);
    setError("");
    try {
      await AgentCoreService.updateApiKey(provider.code, newKey.trim());
      await onSaved();
      onClose();
    } catch (reason) {
      console.error(reason);
      setError(reason instanceof Error ? reason.message : "Cập nhật API key thất bại.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800">Cập nhật API Key</h3>
          <button 
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ cập nhật API key"
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-blue-50 text-blue-800 rounded-xl border border-blue-100">
            <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              {provider.code[0]}
            </div>
            <div>
              <h4 className="font-bold text-sm">{provider.name}</h4>
              <p className="text-xs text-blue-600/80">Nhập API Key mới để ghi đè key hiện tại.</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">API Key</label>
            <div className="relative">
              <input 
                type={showKey ? "text" : "password"}
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/30 outline-none text-sm font-mono"
                placeholder="sk-..."
              />
              <button 
                type="button"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? "Ẩn API key" : "Hiện API key"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors text-sm"
          >
            Hủy
          </button>
          <button 
            type="button"
            onClick={handleUpdateKey}
            disabled={isUpdating || !newKey.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Lưu Key
          </button>
        </div>
      </div>
    </div>
  );
}
