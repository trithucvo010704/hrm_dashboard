"use client";

import React, { useCallback, useState } from "react";
import { 
  Settings, Key, Shield, FileText, BriefcaseBusiness
} from "lucide-react";
import { AIProvider } from "@/lib/types";
import { AgentCoreService } from "@/lib/services/agent-core.service";

import GeneralTab from "@/components/Settings/GeneralTab";
import AiProvidersTab from "@/components/Settings/AiProvidersTab";
import SelfHealingTab from "@/components/Settings/SelfHealingTab";
import EmailTemplatesTab from "@/components/Settings/EmailTemplatesTab";
import CategorySettingsTab from "@/components/Settings/CategorySettingsTab";
import ApiKeyModal from "@/components/Modal/ApiKeyModal";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("ai-providers");
  const [selectedProvider, setSelectedProvider] = useState<AIProvider | null>(null);
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [providerNotice, setProviderNotice] = useState("");

  const handleOpenUpdateModal = (provider: AIProvider) => {
    setSelectedProvider(provider);
  };

  const loadProviders = useCallback(async () => {
    try {
      const envs = await AgentCoreService.getEnvs();
      setProviders(envs.map<AIProvider>((env) => ({
        id: env.id,
        name: env.name,
        code: env.code,
        status: !env.active ? "Inactive" : env.apiKeyConfigured ? "Active" : "Unconfigured",
        lastUsed: env.productionMode ? "Production" : "Local",
        latency: "N/A",
        keyPrefix: env.apiKeyConfigured ? "•••••••• đã cấu hình" : "Chưa cấu hình",
      })));
    } catch (error) {
      console.error("Failed to load agent envs", error);
      setProviders([]);
    }
  }, []);

  React.useEffect(() => {
    void loadProviders();
  }, [loadProviders]);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 h-full custom-scrollbar">
      <div className="mx-auto max-w-[1200px] p-4 sm:p-6 lg:p-8">
        
        {/* Header Section */}
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Cài đặt Hệ thống</h2>
          <p className="text-slate-500">Quản lý cấu hình, API Keys, và theo dõi sức khoẻ Agent AI.</p>
        </header>

        {/* Layout */}
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Tabs */}
          <aside className="w-full md:w-64 shrink-0 space-y-2 bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <button
              onClick={() => setActiveTab("categories")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'categories' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <BriefcaseBusiness className="w-5 h-5" /> Ngành nghề
            </button>
            <button 
              onClick={() => setActiveTab("general")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'general' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Settings className="w-5 h-5" /> Thông tin chung
            </button>
            <button 
              onClick={() => setActiveTab("ai-providers")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'ai-providers' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Key className="w-5 h-5" /> AI Providers & Keys
            </button>
            <button 
              onClick={() => setActiveTab("prompts")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'prompts' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <FileText className="w-5 h-5" /> Prompt Templates
            </button>
            <button 
              onClick={() => setActiveTab("email-templates")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'email-templates' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <FileText className="w-5 h-5" /> Email Templates
            </button>
            <button 
              onClick={() => setActiveTab("self-healing")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'self-healing' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Shield className="w-5 h-5" /> Self-Healing Vault
            </button>
          </aside>

          {/* Main Content Area */}
          <section className="min-h-[600px] flex-1 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-md sm:p-6 lg:p-8">
            {providerNotice && (
              <div role="status" aria-live="polite" className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                {providerNotice}
              </div>
            )}
            
            {activeTab === "general" && <GeneralTab />}
            {activeTab === "ai-providers" && <AiProvidersTab providers={providers} onOpenUpdateModal={handleOpenUpdateModal} />}
            {activeTab === "self-healing" && <SelfHealingTab />}
            {activeTab === "email-templates" && <EmailTemplatesTab />}
            {activeTab === "categories" && <CategorySettingsTab />}

            {activeTab === "prompts" && (
              <div className="space-y-8 animate-in fade-in duration-300 flex flex-col items-center justify-center h-full text-center py-12">
                <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-10 h-10 text-[#f97316]" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Prompt Templates</h3>
                <p className="text-slate-500 max-w-md">Tính năng này đang trong quá trình phát triển. Bạn sẽ có thể tuỳ chỉnh System Prompt cho từng Agent tại đây.</p>
                <button className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-xl font-bold shadow-md hover:bg-slate-800 transition-colors">
                  Đăng ký Early Access
                </button>
              </div>
            )}

          </section>
        </div>
      </div>

      {selectedProvider && (
        <ApiKeyModal 
          provider={selectedProvider} 
          onClose={() => setSelectedProvider(null)} 
          onSaved={async () => {
            await loadProviders();
            setProviderNotice(`Đã cập nhật API key cho ${selectedProvider.name}.`);
          }}
        />
      )}
    </div>
  );
}
