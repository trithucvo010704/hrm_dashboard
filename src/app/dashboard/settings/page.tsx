"use client";

import React, { useEffect, useState } from "react";
import {
  Settings, Shield, FileText, BriefcaseBusiness, Mail
} from "lucide-react";

import GeneralTab from "@/components/Settings/GeneralTab";
import SelfHealingTab from "@/components/Settings/SelfHealingTab";
import EmailTemplatesTab from "@/components/Settings/EmailTemplatesTab";
import CategorySettingsTab from "@/components/Settings/CategorySettingsTab";
import SmtpSettingsTab from "@/components/Settings/SmtpSettingsTab";

const SETTINGS_TABS = [
  "categories",
  "general",
  "email-templates",
  "outbound-email",
  "operations",
] as const;

type SettingsTab = (typeof SETTINGS_TABS)[number];

function tabFromHash(): SettingsTab {
  const candidate = window.location.hash.slice(1);
  return SETTINGS_TABS.includes(candidate as SettingsTab)
    ? (candidate as SettingsTab)
    : "categories";
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("categories");

  useEffect(() => {
    const syncFromUrl = () => {
      const nextTab = tabFromHash();
      setActiveTab(nextTab);
      if (window.location.hash !== `#${nextTab}`) {
        window.history.replaceState(null, "", `#${nextTab}`);
      }
    };

    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("hashchange", syncFromUrl);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, []);

  const selectTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.pushState(null, "", `#${tab}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 h-full custom-scrollbar">
      <div className="mx-auto max-w-[1200px] p-4 sm:p-6 lg:p-8">
        
        {/* Header Section */}
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Cài đặt Hệ thống</h2>
          <p className="text-slate-500">Quản lý thông tin doanh nghiệp, ngành nghề, email và trạng thái vận hành.</p>
        </header>

        {/* Layout */}
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Tabs */}
          <aside className="w-full md:w-64 shrink-0 space-y-2 bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <button
              onClick={() => selectTab("categories")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'categories' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <BriefcaseBusiness className="w-5 h-5" /> Ngành nghề
            </button>
            <button 
              onClick={() => selectTab("general")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'general' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Settings className="w-5 h-5" /> Thông tin chung
            </button>
            <button 
              onClick={() => selectTab("email-templates")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'email-templates' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <FileText className="w-5 h-5" /> Email Templates
            </button>
            <button
              onClick={() => selectTab("outbound-email")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'outbound-email' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Mail className="w-5 h-5" /> Email gửi đi
            </button>
            <button 
              onClick={() => selectTab("operations")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'operations' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Shield className="w-5 h-5" /> Trạng thái vận hành
            </button>
          </aside>

          {/* Main Content Area */}
          <section className="min-h-[600px] flex-1 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-md sm:p-6 lg:p-8">
            {activeTab === "general" && <GeneralTab />}
            {activeTab === "operations" && <SelfHealingTab />}
            {activeTab === "email-templates" && <EmailTemplatesTab />}
            {activeTab === "outbound-email" && <SmtpSettingsTab />}
            {activeTab === "categories" && <CategorySettingsTab />}
          </section>
        </div>
      </div>
    </div>
  );
}
