"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Copy,
  ExternalLink,
  Loader2,
  Megaphone,
  RefreshCw,
  Send,
  Target,
} from "lucide-react";
import { JobService } from "@/lib/services/job.service";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import { CampaignResponse, SocialTargetResponse } from "@/lib/types/social-campaign";
import { JobListItemResponse } from "@/lib/types/job";
import CampaignWizard from "./CampaignWizard";
import SocialRpaStatCard from "./SocialRpaStatCard";

function formatDate(value?: string | null) {
  if (!value) return "Chưa chạy";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusClass(status: string) {
  if (["PUBLISHED", "APPROVED", "ACTIVE", "SUCCEEDED", "COMPLETED"].includes(status)) return "bg-emerald-100 text-emerald-700";
  if (["FAILED", "CANCELLED"].includes(status)) return "bg-rose-100 text-rose-700";
  if (status === "DISPATCHED" || status.includes("PENDING")) return "bg-orange-100 text-orange-700";
  return "bg-slate-100 text-slate-600";
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    DRAFT: "Bản nháp",
    PENDING_APPROVAL: "Chờ duyệt",
    APPROVED: "Đã duyệt",
    ACTIVE: "Đang chạy",
    PAUSED: "Tạm dừng",
    PUBLISHED: "Đã phát hành",
    COMPLETED: "Hoàn thành",
    CANCELLED: "Đã hủy",
    FAILED: "Có lỗi",
  };
  return labels[status] ?? status;
}

interface CampaignsTabProps {
  onGoTargets?: () => void;
}

export default function CampaignsTab({ onGoTargets }: CampaignsTabProps) {
  const [campaigns, setCampaigns] = useState<CampaignResponse[]>([]);
  const [jobs, setJobs] = useState<JobListItemResponse[]>([]);
  const [targets, setTargets] = useState<SocialTargetResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    const [campaignResult, jobResult, targetResult] = await Promise.allSettled([
      SocialCampaignService.listCampaigns(),
      JobService.getJobs(1, 50, "ACTIVE"),
      SocialCampaignService.listTargets(),
    ]);
    setCampaigns(campaignResult.status === "fulfilled" ? campaignResult.value : []);
    setJobs(jobResult.status === "fulfilled" ? jobResult.value.content : []);
    setTargets(targetResult.status === "fulfilled" ? targetResult.value.filter((target) => target.active) : []);

    const failedParts: string[] = [];
    if (campaignResult.status === "rejected") failedParts.push("danh sách chiến dịch");
    if (jobResult.status === "rejected") failedParts.push("tin tuyển dụng đã công khai");
    if (targetResult.status === "rejected") failedParts.push("kênh đăng tuyển");
    if (failedParts.length > 0) {
      setLoadError(`Không tải được ${failedParts.join(", ")}. Hãy thử làm mới trước khi tạo chiến dịch.`);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = useMemo(() => {
    const totalChannels = campaigns.reduce((sum, campaign) => sum + campaign.targets.length, 0);
    const active = campaigns.filter((campaign) => ["APPROVED", "ACTIVE", "PUBLISHED"].includes(campaign.status)).length;
    const pending = campaigns.filter((campaign) => ["DRAFT", "PENDING_APPROVAL"].includes(campaign.status)).length;
    return { total: campaigns.length, active, totalChannels, pending };
  }, [campaigns]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SocialRpaStatCard icon={Megaphone} label="Tổng chiến dịch" value={String(stats.total)} hint="Tất cả chiến dịch tuyển dụng" tone="orange" />
        <SocialRpaStatCard icon={Send} label="Đang hoạt động" value={String(stats.active)} hint="Đã duyệt hoặc đang chạy" tone="green" />
        <SocialRpaStatCard icon={Target} label="Kênh đang sử dụng" value={String(stats.totalChannels)} hint="Nhóm, Fanpage và trang cá nhân" tone="blue" />
        <SocialRpaStatCard icon={BarChart3} label="Chờ HR hoàn tất" value={String(stats.pending)} hint="Bản nháp hoặc chờ duyệt" tone="slate" />
      </div>

      {loadError && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{loadError}</span>
          <button type="button" onClick={() => void refresh()} className="min-h-10 rounded-lg border border-rose-200 bg-white px-3 text-xs font-black">
            Thử lại
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(500px,0.9fr)_minmax(620px,1.1fr)]">
        <CampaignWizard
          jobs={jobs}
          targets={targets}
          onGoTargets={onGoTargets}
          onCreated={refresh}
        />

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-6">
            <div>
              <h3 className="text-lg font-black text-slate-900">Chiến dịch hiện có</h3>
              <p className="mt-1 text-sm text-slate-500">Theo dõi tiến độ, nội dung và kết quả tuyển dụng.</p>
            </div>
            <button type="button" onClick={() => void refresh()} aria-label="Làm mới danh sách chiến dịch" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:border-orange-300 hover:text-orange-700">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </header>

          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <div className="px-5 py-16 text-center text-sm text-slate-500">
                <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-orange-600" />
                Đang tải chiến dịch…
              </div>
            ) : campaigns.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <Megaphone className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-3 font-bold text-slate-700">Chưa có chiến dịch nào.</p>
                <p className="mt-1 text-sm text-slate-500">Bắt đầu từ vị trí đã công khai ở biểu mẫu bên trái.</p>
              </div>
            ) : campaigns.map((campaign) => (
              <article key={campaign.id} className="p-5 transition hover:bg-slate-50/70 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="truncate font-black text-slate-900">{campaign.name}</h4>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-black ${statusClass(campaign.status)}`}>
                        {statusLabel(campaign.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-600">{campaign.jobTitle}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {campaign.targets.slice(0, 3).map((targetItem) => (
                        <span key={targetItem.id} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          {targetItem.targetName}
                        </span>
                      ))}
                      {campaign.targets.length > 3 && <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">+{campaign.targets.length - 3} kênh</span>}
                      {campaign.targets.length === 0 && <span className="text-xs font-semibold text-amber-700">Chưa chọn kênh đăng</span>}
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      {campaign.scheduleStart && campaign.scheduleEnd
                        ? `${campaign.scheduleStart} → ${campaign.scheduleEnd} · ${campaign.postsPerDay ?? 1} bài/ngày`
                        : `Cập nhật gần nhất: ${formatDate(campaign.publishedAt)}`}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {campaign.targets[0]?.trackingUrl && (
                      <button type="button" onClick={() => navigator.clipboard.writeText(campaign.targets[0].trackingUrl ?? "")} aria-label="Sao chép đường dẫn theo dõi" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-orange-700">
                        <Copy className="h-4 w-4" />
                      </button>
                    )}
                    <Link href={`/dashboard/social-rpa/campaigns/${campaign.id}`} aria-label={`Mở chiến dịch ${campaign.name}`} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-orange-700">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <Link href={`/dashboard/social-rpa/campaigns/${campaign.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-black text-white hover:bg-slate-800">
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
