"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BarChart3, Copy, ExternalLink, Loader2, MousePointerClick, RefreshCw, Send, Users } from "lucide-react";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import { CampaignAnalyticsResponse, CampaignResponse } from "@/lib/types/social-campaign";
import SocialRpaStatCard from "@/components/SocialRpa/SocialRpaStatCard";

function formatDate(value?: string | null) {
  if (!value) return "Chưa publish";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusClass(status: string) {
  if (status === "PUBLISHED" || status === "SUCCEEDED") return "bg-emerald-100 text-emerald-700";
  if (status === "FAILED") return "bg-rose-100 text-rose-700";
  if (status.includes("PENDING") || status === "DISPATCHED" || status === "QUEUED") return "bg-orange-100 text-[#f97316]";
  return "bg-slate-100 text-slate-600";
}

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const campaignId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [analytics, setAnalytics] = useState<CampaignAnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!campaignId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [campaignData, analyticsData] = await Promise.all([
        SocialCampaignService.getCampaign(campaignId),
        SocialCampaignService.getAnalytics(campaignId),
      ]);
      setCampaign(campaignData);
      setAnalytics(analyticsData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Không tải được campaign.");
    } finally {
      setIsLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const analyticsByTarget = useMemo(() => {
    const map = new Map<string, CampaignAnalyticsResponse["sources"][number]>();
    analytics?.sources.forEach((source) => map.set(source.campaignTargetId, source));
    return map;
  }, [analytics]);

  const publishAction = useMemo(() => {
    const targets = campaign?.targets ?? [];
    const hasTargets = targets.length > 0;
    const allDone = hasTargets && targets.every((target) => target.status === "SUCCEEDED" || target.status === "SKIPPED_INACTIVE");
    const hasRetryable = targets.some((target) => ["FAILED", "PENDING_DEVICE", "PENDING_WORKER", "QUEUED", "READY"].includes(target.status));
    return {
      disabled: !campaign || allDone || (!hasRetryable && campaign?.status === "PUBLISHED"),
      label: allDone ? "Completed" : campaign?.status === "PUBLISHED" ? "Retry failed targets" : "Publish",
    };
  }, [campaign]);

  const handlePublish = async () => {
    if (!campaignId) return;
    setIsPublishing(true);
    setError(null);
    try {
      await SocialCampaignService.publishCampaign(campaignId);
      await refresh();
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Publish campaign thất bại.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="h-full flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8 custom-scrollbar">
      <div className="mx-auto max-w-[1440px] space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <nav className="mb-2 flex items-center gap-2 text-xs text-slate-500">
              <button onClick={() => router.push("/dashboard/social-rpa")} className="hover:text-[#f97316]">Social RPA</button>
              <span>›</span>
              <span className="font-semibold text-[#f97316]">Campaign detail</span>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/dashboard/social-rpa" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-[#f97316]">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <h2 className="text-3xl font-bold text-slate-900">{campaign?.name ?? "Campaign"}</h2>
                <p className="mt-1 text-slate-500">{campaign?.jobTitle ?? "Đang tải dữ liệu campaign..."}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => void refresh()} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 hover:border-[#f97316] hover:text-[#f97316]">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Làm mới
            </button>
            <button onClick={() => void handlePublish()} disabled={isPublishing || publishAction.disabled} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#f97316] px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-[#ea580c] disabled:cursor-not-allowed disabled:opacity-60">
              {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {publishAction.label}
            </button>
          </div>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <SocialRpaStatCard icon={MousePointerClick} label="Clicks" value={String(analytics?.clicks ?? 0)} hint="Tổng click tracking link" tone="orange" />
          <SocialRpaStatCard icon={Users} label="Leads" value={String(analytics?.leads ?? 0)} hint="CandidateLead realtime" tone="green" />
          <SocialRpaStatCard icon={BarChart3} label="Applies" value={String(analytics?.applies ?? 0)} hint="Ứng viên đã nộp hồ sơ" tone="blue" />
          <SocialRpaStatCard icon={ExternalLink} label="Conversion" value={`${analytics?.conversionRate ?? 0}%`} hint="Applies / Clicks" tone="slate" />
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white/85 shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-lg font-black text-slate-900">Targets & tracking links</h3>
              {campaign?.status && <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(campaign.status)}`}>{campaign.status}</span>}
            </div>
            <p className="mt-1 text-sm text-slate-500">Mỗi target có sourceCode và trackingUrl riêng để đo lead.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Tracking</th>
                  <th className="px-5 py-3">Worker job</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Clicks</th>
                  <th className="px-5 py-3 text-right">Leads</th>
                  <th className="px-5 py-3 text-right">Applies</th>
                  <th className="px-5 py-3">Last error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#f97316]" />Đang tải campaign...</td></tr>
                ) : !campaign || campaign.targets.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-500">Campaign chưa có target.</td></tr>
                ) : campaign.targets.map((target) => {
                  const sourceStats = analyticsByTarget.get(target.id);
                  return (
                    <tr key={target.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-black text-slate-900">{target.targetName}</p>
                        <p className="mt-1 text-xs font-semibold text-slate-500">{target.targetType} · {formatDate(target.publishedAt)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <button onClick={() => target.sourceCode && navigator.clipboard.writeText(target.sourceCode)} className="inline-flex max-w-72 items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#f97316]">
                            <Copy className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{target.sourceCode ?? "No source"}</span>
                          </button>
                          <button onClick={() => target.trackingUrl && navigator.clipboard.writeText(target.trackingUrl)} className="block max-w-72 truncate text-xs text-slate-500 hover:text-[#f97316]">
                            {target.trackingUrl ?? "No tracking URL"}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-500">{target.workerJobId ?? "Graph/API or not dispatched"}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(target.status)}`}>{target.status}</span></td>
                      <td className="px-5 py-4 text-right font-bold text-slate-800">{sourceStats?.clicks ?? 0}</td>
                      <td className="px-5 py-4 text-right font-bold text-slate-800">{sourceStats?.leads ?? 0}</td>
                      <td className="px-5 py-4 text-right font-bold text-slate-800">{sourceStats?.applies ?? 0}</td>
                      <td className="max-w-72 px-5 py-4 text-xs text-rose-600">{target.lastError ?? "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
