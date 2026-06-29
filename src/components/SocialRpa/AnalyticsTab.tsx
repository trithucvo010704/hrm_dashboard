"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BarChart3, Copy, Loader2, MousePointerClick, RefreshCw, TrendingUp, Users } from "lucide-react";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import { CampaignAnalyticsResponse, CampaignResponse } from "@/lib/types/social-campaign";
import SocialRpaStatCard from "./SocialRpaStatCard";

function statusClass(status: string) {
  if (status === "SUCCEEDED") return "bg-emerald-100 text-emerald-700";
  if (status === "FAILED") return "bg-rose-100 text-rose-700";
  if (status.includes("PENDING") || status === "DISPATCHED") return "bg-orange-100 text-[#f97316]";
  return "bg-slate-100 text-slate-600";
}

export default function AnalyticsTab() {
  const [campaigns, setCampaigns] = useState<CampaignResponse[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [analytics, setAnalytics] = useState<CampaignAnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCampaigns = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await SocialCampaignService.listCampaigns();
      setCampaigns(data);
      const nextId = selectedCampaignId || data[0]?.id || "";
      setSelectedCampaignId(nextId);
      if (nextId) {
        setAnalytics(await SocialCampaignService.getAnalytics(nextId));
      } else {
        setAnalytics(null);
      }
    } catch (loadError) {
      setCampaigns([]);
      setAnalytics(null);
      setError(loadError instanceof Error ? loadError.message : "Không tải được analytics.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedCampaignId]);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  const handleSelectCampaign = async (id: string) => {
    setSelectedCampaignId(id);
    setIsLoading(true);
    setError(null);
    try {
      setAnalytics(await SocialCampaignService.getAnalytics(id));
    } catch (loadError) {
      setAnalytics(null);
      setError(loadError instanceof Error ? loadError.message : "Không tải được analytics campaign.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCampaign = useMemo(
    () => campaigns.find((campaign) => campaign.id === selectedCampaignId),
    [campaigns, selectedCampaignId]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white/85 p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900">Source analytics</h3>
            <p className="text-sm text-slate-500">Đo hiệu quả từng group, wall, fanpage theo tracking link thật.</p>
          </div>
          <div className="flex w-full gap-2 md:w-auto">
            <select
              value={selectedCampaignId}
              onChange={(event) => void handleSelectCampaign(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 outline-none md:w-80"
            >
              {campaigns.length === 0 ? <option value="">Chưa có campaign</option> : campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>{campaign.name}</option>
              ))}
            </select>
            <button onClick={() => void loadCampaigns()} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#f97316] hover:text-[#f97316]">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SocialRpaStatCard icon={MousePointerClick} label="Clicks" value={String(analytics?.clicks ?? 0)} hint={selectedCampaign?.name ?? "Chưa chọn campaign"} tone="orange" />
        <SocialRpaStatCard icon={Users} label="Leads" value={String(analytics?.leads ?? 0)} hint="CandidateLead realtime" tone="green" />
        <SocialRpaStatCard icon={Activity} label="Applies" value={String(analytics?.applies ?? 0)} hint="Application có sourceCode" tone="blue" />
        <SocialRpaStatCard icon={TrendingUp} label="Conversion" value={`${analytics?.conversionRate ?? 0}%`} hint="Applies / Clicks" tone="slate" />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white/85 shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-black text-slate-900">Hiệu quả từng nguồn</h3>
          <p className="text-sm text-slate-500">Nguồn không có click/apply vẫn hiện 0 để HR so sánh nhanh.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Clicks</th>
                <th className="px-5 py-3 text-right">Leads</th>
                <th className="px-5 py-3 text-right">Applies</th>
                <th className="px-5 py-3 text-right">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#f97316]" />Đang tải analytics...</td></tr>
              ) : !analytics || analytics.sources.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">Campaign chưa có source analytics.</td></tr>
              ) : analytics.sources.map((source) => (
                <tr key={source.campaignTargetId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-black text-slate-900">{source.targetName}</p>
                    <button onClick={() => source.sourceCode && navigator.clipboard.writeText(source.sourceCode)} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#f97316]">
                      <Copy className="h-3.5 w-3.5" />
                      {source.sourceCode ?? "No source"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-slate-600">{source.targetType}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(source.status)}`}>{source.status}</span></td>
                  <td className="px-5 py-4 text-right font-bold text-slate-800">{source.clicks}</td>
                  <td className="px-5 py-4 text-right font-bold text-slate-800">{source.leads}</td>
                  <td className="px-5 py-4 text-right font-bold text-slate-800">{source.applies}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="ml-auto flex w-32 items-center justify-end gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#f97316]" style={{ width: `${Math.min(source.conversionRate, 100)}%` }} />
                      </div>
                      <span className="w-12 text-right text-sm font-black text-slate-800">{source.conversionRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        <BarChart3 className="mr-2 inline h-4 w-4 text-[#f97316]" />
        Số liệu hiện được tính realtime từ `TrackingEvent` và `CandidateLead`, chưa dùng cache daily summary.
      </div>
    </div>
  );
}
