import React from "react";
import { Bot, KeyRound, Settings, ShieldAlert } from "lucide-react";
import { AIProvider } from "@/lib/types";

interface AiProvidersTabProps {
  providers: AIProvider[];
  onOpenUpdateModal: (provider: AIProvider) => void;
}

export default function AiProvidersTab({ providers, onOpenUpdateModal }: AiProvidersTabProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800">
            <Bot className="w-6 h-6 text-[#f97316]" /> Nhà cung cấp AI
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Cấu hình API key cho các nhà cung cấp đã được hệ thống V1 hỗ trợ.
          </p>
        </div>
        <p className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">
          <KeyRound className="h-4 w-4" />
          Catalog được quản trị bằng seed/backend
        </p>
      </div>

      <div role="note" className="flex items-start gap-3 border-y border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <p className="leading-6">
          Mỗi tác vụ dùng đúng provider đã được cấu hình. Nếu provider đó lỗi, tác vụ sẽ dừng và trả lỗi;
          hệ thống không tự chuyển sang provider khác.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {providers.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm font-semibold text-slate-500">
            Chưa tải được danh sách nhà cung cấp AI.
          </div>
        )}
        {providers.map((provider) => (
          <div key={provider.id} className="border border-slate-200 rounded-2xl p-6 bg-white hover:shadow-md transition-shadow relative group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${provider.code === 'OPENAI' ? 'bg-slate-900 text-white' : provider.code === 'GEMINI' ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'}`}>
                  {provider.code[0]}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-lg">{provider.name}</h4>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${provider.status === 'Active' ? 'bg-green-100 text-green-700' : provider.status === 'Unconfigured' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                    {provider.status === 'Active' && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>}
                    {provider.status === "Active"
                      ? "Đã cấu hình"
                      : provider.status === "Unconfigured"
                        ? "Chưa cấu hình"
                        : provider.status === "Inactive"
                          ? "Đã tắt"
                          : "Có lỗi"}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => onOpenUpdateModal(provider)}
                type="button"
                className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors"
                title={`Cập nhật API key cho ${provider.name}`}
                aria-label={`Cập nhật API key cho ${provider.name}`}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
            
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
              <p className="text-xs text-slate-500 mb-1 font-semibold uppercase">API Key (Masked)</p>
              <p className="font-mono text-sm text-slate-700 tracking-wider">{provider.keyPrefix}</p>
            </div>

            <div className="border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
              Chưa có telemetry về lần sử dụng gần nhất hoặc độ trễ từ backend.
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
