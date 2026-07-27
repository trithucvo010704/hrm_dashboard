"use client";

import React, { useState } from "react";
import { AlertTriangle, BarChart3, Boxes, Cpu, LayoutDashboard, Plus, Target, WandSparkles } from "lucide-react";
import OverviewTab from "@/components/SocialRpa/OverviewTab";
import CampaignsTab from "@/components/SocialRpa/CampaignsTab";
import TargetsTab from "@/components/SocialRpa/TargetsTab";
import WorkersTab from "@/components/SocialRpa/WorkersTab";
import AnalyticsTab from "@/components/SocialRpa/AnalyticsTab";
import ResourceManagerTab from "@/components/SocialRpa/ResourceManagerTab";
import WorkerVerificationsTab from "@/components/SocialRpa/WorkerVerificationsTab";

type SocialRpaTab = "overview" | "campaigns" | "resources" | "targets" | "workers" | "verifications" | "analytics";

const tabs: { id: SocialRpaTab; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "campaigns", label: "Campaigns", icon: WandSparkles },
  { id: "resources", label: "Resources", icon: Boxes },
  { id: "targets", label: "Targets", icon: Target },
  { id: "workers", label: "Workers", icon: Cpu },
  { id: "verifications", label: "Cần xác minh", icon: AlertTriangle },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export default function SocialRPAHubPage() {
  const [activeTab, setActiveTab] = useState<SocialRpaTab>("overview");

  return (
    <div className="h-full flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8 custom-scrollbar">
      <div className="max-w-[1440px] mx-auto space-y-8">

        <div className="flex justify-between items-end">
          <div>
            <nav className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span>Facebook RPA</span>
              <span>›</span>
              <span className="text-[#f97316] font-semibold">Campaign & Worker Control</span>
            </nav>
            <h2 className="text-3xl font-bold text-slate-900">Social RPA Hub</h2>
            <p className="text-slate-500 mt-1">Quản lý campaign đăng job, target động, worker device và source analytics.</p>
          </div>
          <button
            onClick={() => setActiveTab("campaigns")}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#f97316] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:bg-[#ea580c] transition-all"
          >
            <Plus className="w-5 h-5" /> Tạo chiến dịch đăng
          </button>
        </div>

        <div className="overflow-x-auto border-b border-slate-200">
          <div className="flex min-w-max items-center gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-all ${
                    isActive
                      ? "border-[#f97316] text-[#f97316]"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "campaigns" && <CampaignsTab onGoTargets={() => setActiveTab("targets")} />}
        {activeTab === "resources" && <ResourceManagerTab />}
        {activeTab === "targets" && <TargetsTab />}
        {activeTab === "workers" && <WorkersTab />}
        {activeTab === "verifications" && <WorkerVerificationsTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
      </div>
    </div>
  );
}
