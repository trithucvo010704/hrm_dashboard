"use client";

import React, { useState } from "react";
import {
  Settings, Shield, FileText, BriefcaseBusiness
} from "lucide-react";

import GeneralTab from "@/components/Settings/GeneralTab";
import SelfHealingTab from "@/components/Settings/SelfHealingTab";
import EmailTemplatesTab from "@/components/Settings/EmailTemplatesTab";
import CategorySettingsTab from "@/components/Settings/CategorySettingsTab";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("categories");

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
              onClick={() => setActiveTab("email-templates")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'email-templates' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <FileText className="w-5 h-5" /> Email Templates
            </button>
            <button 
              onClick={() => setActiveTab("self-healing")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'self-healing' ? 'bg-[#f97316]/10 text-[#f97316]' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Shield className="w-5 h-5" /> Trạng thái vận hành
            </button>
          </aside>

          {/* Main Content Area */}
          <section className="min-h-[600px] flex-1 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-md sm:p-6 lg:p-8">
            {activeTab === "general" && <GeneralTab />}
            {activeTab === "self-healing" && <SelfHealingTab />}
            {activeTab === "email-templates" && <EmailTemplatesTab />}
            {activeTab === "categories" && <CategorySettingsTab />}
          </section>
        </div>
      </div>
    </div>
  );
}
