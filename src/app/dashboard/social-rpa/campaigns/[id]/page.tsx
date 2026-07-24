"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, BarChart3, CalendarDays, CheckCircle2, Copy, ExternalLink, Loader2, MessageCircleMore, MousePointerClick, Pause, Play, RefreshCw, ShieldCheck, Sparkles, Users, X, XCircle } from "lucide-react";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import { CampaignAnalyticsResponse, CampaignApprovalMode, CampaignLeadResponse, CampaignPlanResponse, CampaignResponse, CampaignSlotExecutionPreview } from "@/lib/types/social-campaign";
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
  if (["PUBLISHED", "SUCCEEDED", "POSTED", "APPLIED"].includes(status)) return "bg-emerald-100 text-emerald-700";
  if (["FAILED", "VERIFY_FAILED"].includes(status)) return "bg-rose-100 text-rose-700";
  if (status.includes("PENDING") || ["DISPATCHED", "QUEUED", "LINK_SENT", "INTERESTED"].includes(status)) return "bg-orange-100 text-[#f97316]";
  return "bg-slate-100 text-slate-600";
}

function isPublicTrackingUrl(value?: string | null) {
  if (!value) return false;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (!['http:', 'https:'].includes(url.protocol)) return false;
    if (host === 'localhost' || host === '::1' || host.endsWith('.local')) return false;
    if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) return false;
    const private172 = host.match(/^172\.(\d{1,3})\./);
    return !private172 || Number(private172[1]) < 16 || Number(private172[1]) > 31;
  } catch {
    return false;
  }
}

function isLegacyUnsafeContent(content: string) {
  return /(^|\s)(\*\*|```|#{1,6}\s)/m.test(content)
    || /https?:\/\/(?:localhost|127\.0\.0\.1|\[?::1\]?)(?::\d+)?/i.test(content);
}

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const campaignId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
  const [analytics, setAnalytics] = useState<CampaignAnalyticsResponse | null>(null);
  const [leads, setLeads] = useState<CampaignLeadResponse[]>([]);
  const [plan, setPlan] = useState<CampaignPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlanning, setIsPlanning] = useState(false);
  const [campaignAction, setCampaignAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [scheduleStart, setScheduleStart] = useState(today);
  const [scheduleEnd, setScheduleEnd] = useState(today);
  const [postsPerDay, setPostsPerDay] = useState(1);
  const [minSpacingMinutes, setMinSpacingMinutes] = useState(60);
  const [windowStart, setWindowStart] = useState("09:00");
  const [windowEnd, setWindowEnd] = useState("18:00");
  const [excludedDates, setExcludedDates] = useState("");
  const [tone, setTone] = useState("Chuyên nghiệp, gần gũi");
  const [goal, setGoal] = useState("Thu hút ứng viên phù hợp và dẫn về trang ứng tuyển");
  const [approvalMode, setApprovalMode] = useState<CampaignApprovalMode>("WHOLE_PLAN");
  const [executionPreview, setExecutionPreview] = useState<CampaignSlotExecutionPreview | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [externalPostConfirmed, setExternalPostConfirmed] = useState(false);
  const [scanningSlotId, setScanningSlotId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const previewTrackingReady = isPublicTrackingUrl(executionPreview?.trackingUrl);

  const refresh = useCallback(async () => {
    if (!campaignId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [campaignResult, analyticsResult, planResult, leadsResult] = await Promise.allSettled([
        SocialCampaignService.getCampaign(campaignId),
        SocialCampaignService.getAnalytics(campaignId),
        SocialCampaignService.getLatestPlan(campaignId),
        SocialCampaignService.getLeads(campaignId),
      ]);
      if (campaignResult.status === "rejected") throw campaignResult.reason;
      setCampaign(campaignResult.value);
      setAnalytics(analyticsResult.status === "fulfilled" ? analyticsResult.value : null);
      setPlan(planResult.status === "fulfilled" ? planResult.value : null);
      setLeads(leadsResult.status === "fulfilled" ? leadsResult.value : []);
      if (campaignResult.value.scheduleStart) setScheduleStart(campaignResult.value.scheduleStart);
      if (campaignResult.value.scheduleEnd) setScheduleEnd(campaignResult.value.scheduleEnd);
      if (campaignResult.value.postsPerDay) setPostsPerDay(campaignResult.value.postsPerDay);
      if (campaignResult.value.approvalMode) setApprovalMode(campaignResult.value.approvalMode);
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

  const handlePlan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!campaignId || !campaign) return;
    setIsPlanning(true);
    setError(null);
    try {
      const generated = await SocialCampaignService.planCampaign(campaignId, {
        scheduleStart,
        scheduleEnd,
        timezone: "Asia/Ho_Chi_Minh",
        postsPerDay,
        minSpacingMinutes,
        postingWindows: [{ startTime: windowStart, endTime: windowEnd }],
        excludedDates: excludedDates.split(",").map((value) => value.trim()).filter(Boolean),
        socialTargetIds: campaign.targets.map((target) => target.socialTargetId),
        tone,
        goal,
        approvalMode,
      });
      setPlan(generated);
      await refresh();
    } catch (planError) {
      setError(planError instanceof Error ? planError.message : "AI không tạo được kế hoạch.");
    } finally {
      setIsPlanning(false);
    }
  };

  const handleApprove = async () => {
    if (!campaignId || !plan) return;
    setCampaignAction("approve");
    setError(null);
    try {
      setPlan(await SocialCampaignService.approvePlan(campaignId, plan.revisionId));
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Không duyệt được kế hoạch.");
    } finally {
      setCampaignAction(null);
    }
  };

  const handleLifecycle = async (action: "pause" | "resume" | "cancel") => {
    if (!campaignId) return;
    setCampaignAction(action);
    setError(null);
    try {
      if (action === "pause") await SocialCampaignService.pauseCampaign(campaignId);
      if (action === "resume") await SocialCampaignService.resumeCampaign(campaignId);
      if (action === "cancel") await SocialCampaignService.cancelCampaign(campaignId);
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Không cập nhật được campaign.");
    } finally {
      setCampaignAction(null);
    }
  };

  const openExecutionPreview = async (slotId: string) => {
    if (!campaignId) return;
    setIsPreviewLoading(true);
    setError(null);
    try {
      setExecutionPreview(await SocialCampaignService.getExecutionPreview(campaignId, slotId));
      setExternalPostConfirmed(false);
    } catch (previewError) {
      setError(previewError instanceof Error ? previewError.message : "Không tải được bước kiểm tra trước khi đăng.");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const dispatchExternalPost = async () => {
    if (!campaignId || !executionPreview || !externalPostConfirmed || !previewTrackingReady) return;
    setIsDispatching(true);
    setError(null);
    try {
      await SocialCampaignService.dispatchSlot(campaignId, executionPreview.slotId);
      setExecutionPreview(null);
      setExternalPostConfirmed(false);
      await refresh();
    } catch (dispatchError) {
      setError(dispatchError instanceof Error ? dispatchError.message : "Không dispatch được bài Facebook.");
    } finally {
      setIsDispatching(false);
    }
  };

  const scanComments = async (slotId: string) => {
    if (!campaignId || scanningSlotId) return;
    setScanningSlotId(slotId);
    setError(null);
    setNotice(null);
    try {
      const result = await SocialCampaignService.scanSlotComments(campaignId, slotId);
      setNotice(`Đã giao Worker quét bình luận của đúng bài đăng. Job: ${result.workerJobId}`);
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Không tạo được comment scan job.");
    } finally {
      setScanningSlotId(null);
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
            {plan?.revisionStatus === "IN_REVIEW" && <button onClick={() => void handleApprove()} disabled={campaignAction !== null} className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"><CheckCircle2 className="h-4 w-4" />Duyệt kế hoạch</button>}
            {["APPROVED", "ACTIVE"].includes(campaign?.status ?? "") && <button onClick={() => void handleLifecycle("pause")} disabled={campaignAction !== null} className="inline-flex h-10 items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 text-sm font-bold text-amber-700"><Pause className="h-4 w-4" />Pause</button>}
            {campaign?.status === "PAUSED" && <button onClick={() => void handleLifecycle("resume")} disabled={campaignAction !== null} className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-700"><Play className="h-4 w-4" />Resume</button>}
            {!campaign || ["CANCELLED", "COMPLETED"].includes(campaign.status) ? null : <button onClick={() => void handleLifecycle("cancel")} disabled={campaignAction !== null} className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-700"><XCircle className="h-4 w-4" />Hủy</button>}
          </div>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{notice}</div>}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <SocialRpaStatCard icon={MousePointerClick} label="Clicks" value={String(analytics?.clicks ?? 0)} hint="Tổng click tracking link" tone="orange" />
          <SocialRpaStatCard icon={Users} label="Leads" value={String(analytics?.leads ?? 0)} hint="CandidateLead realtime" tone="green" />
          <SocialRpaStatCard icon={BarChart3} label="Applies" value={String(analytics?.applies ?? 0)} hint="Ứng viên đã nộp hồ sơ" tone="blue" />
          <SocialRpaStatCard icon={ExternalLink} label="Conversion" value={`${analytics?.conversionRate ?? 0}%`} hint="Applies / Clicks" tone="slate" />
        </div>

        <section className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
          <form onSubmit={handlePlan} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-[#f97316]"><Sparkles className="h-5 w-5" /></div><div><h3 className="font-black text-slate-900">Organic Campaign Planner</h3><p className="text-xs text-slate-500">AI viết nội dung; backend khóa lịch và resource.</p></div></div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="text-xs font-bold text-slate-600">Bắt đầu<input type="date" required value={scheduleStart} onChange={(event) => setScheduleStart(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">Kết thúc<input type="date" required value={scheduleEnd} min={scheduleStart} onChange={(event) => setScheduleEnd(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">Bài/ngày<input type="number" min={1} max={20} value={postsPerDay} onChange={(event) => setPostsPerDay(Number(event.target.value))} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">Cách nhau (phút)<input type="number" min={0} max={1440} value={minSpacingMinutes} onChange={(event) => setMinSpacingMinutes(Number(event.target.value))} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">Từ giờ<input type="time" required value={windowStart} onChange={(event) => setWindowStart(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">Đến giờ<input type="time" required value={windowEnd} onChange={(event) => setWindowEnd(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
            </div>
            <label className="mt-3 block text-xs font-bold text-slate-600">Ngày không đăng<input value={excludedDates} onChange={(event) => setExcludedDates(event.target.value)} placeholder="2026-07-26, 2026-07-27" className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
            <label className="mt-3 block text-xs font-bold text-slate-600">Tone<input value={tone} onChange={(event) => setTone(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
            <label className="mt-3 block text-xs font-bold text-slate-600">Mục tiêu<textarea rows={3} value={goal} onChange={(event) => setGoal(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
            <label className="mt-3 block text-xs font-bold text-slate-600">Cách duyệt<select value={approvalMode} onChange={(event) => setApprovalMode(event.target.value as CampaignApprovalMode)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="WHOLE_PLAN">Duyệt toàn bộ kế hoạch</option><option value="PER_SLOT">Duyệt từng bài</option></select></label>
            <button disabled={isPlanning || !campaign?.targets.length} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-4 text-sm font-bold text-white disabled:opacity-60">{isPlanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}{plan ? "Tạo revision mới" : "AI lập kế hoạch"}</button>
            <p className="mt-3 text-xs leading-5 text-slate-500">Không có thao tác đăng Facebook ở bước này. Revision mới không sửa revision đã duyệt.</p>
          </form>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4"><div><h3 className="font-black text-slate-900">Lịch đề xuất</h3><p className="text-sm text-slate-500">{plan ? `Revision ${plan.revisionNumber} · ${plan.revisionStatus}` : "Chưa có revision"}</p></div>{plan && <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(plan.revisionStatus)}`}>{plan.slots.length} bài</span>}</div>
            <div className="max-h-[720px] space-y-3 overflow-y-auto p-4 custom-scrollbar">
              {!plan ? <div className="py-16 text-center text-sm text-slate-500">Nhập yêu cầu để AI tạo lịch và content variants.</div> : plan.slots.map((slot) => <article key={slot.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-black text-slate-900">{slot.targetName}</p><p className="mt-1 text-xs text-slate-500">{formatDate(slot.scheduledAt)}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(slot.status)}`}>{slot.status}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{slot.content}</p>{isLegacyUnsafeContent(slot.content) && <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-800">Dữ liệu lịch sử tạo trước guard plain text/public URL. Không dùng lại nội dung này để đăng mới.</p>}{slot.rationale && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">AI: {slot.rationale}</p>}{slot.warnings.length > 0 && <p className="mt-2 text-xs text-amber-700">{slot.warnings.join(" · ")}</p>}<div className="mt-4 flex flex-wrap gap-2">{slot.status === "SCHEDULED" && <button type="button" onClick={() => void openExecutionPreview(slot.id)} disabled={isPreviewLoading} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 text-sm font-bold text-orange-700 hover:bg-orange-100 disabled:opacity-60"><ShieldCheck className="h-4 w-4" />Kiểm tra trước khi đăng</button>}{slot.status === "POSTED" && slot.postedUrl && <button type="button" onClick={() => void scanComments(slot.id)} disabled={scanningSlotId !== null} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-60">{scanningSlotId === slot.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircleMore className="h-4 w-4" />}Quét bình luận bài này</button>}{slot.postedUrl && <a href={slot.postedUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-bold text-emerald-700 hover:underline"><ExternalLink className="h-4 w-4" />Mở bài đã đăng</a>}</div></article>)}
            </div>
          </div>
        </section>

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

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white/85 shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Lead → Application</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Theo dõi từng người quan tâm từ bình luận đến hồ sơ trong Pipeline.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {leads.length} lead
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Ứng viên/Lead</th>
                  <th className="px-5 py-3">Nguồn</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3">Cập nhật</th>
                  <th className="px-5 py-3 text-right">Pipeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">Đang tải lead...</td></tr>
                ) : leads.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">Chưa có lead từ campaign này.</td></tr>
                ) : leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-black text-slate-900">{lead.fullName || "Khách Facebook chưa cung cấp tên"}</p>
                      <p className="mt-1 text-xs text-slate-500">{lead.email || lead.phone || "Chưa có thông tin liên hệ"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-700">{lead.targetName || "Nguồn trực tiếp"}</p>
                      <p className="mt-1 font-mono text-xs text-slate-500">{lead.sourceCode || "DIRECT"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(lead.status)}`}>{lead.status}</span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{formatDate(lead.lastSeenAt)}</td>
                    <td className="px-5 py-4 text-right">
                      {lead.applicationId ? (
                        <Link
                          href={`/dashboard/applications/list?applicationId=${encodeURIComponent(lead.applicationId)}`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-bold text-blue-700 hover:bg-blue-100"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Mở hồ sơ
                        </Link>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">Chưa nộp hồ sơ</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {executionPreview && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="external-post-title">
          <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
              <div><p className="text-xs font-black uppercase tracking-[0.16em] text-orange-600">External action · Facebook</p><h3 id="external-post-title" className="mt-1 text-xl font-black text-slate-900">Kiểm tra trước khi đăng thật</h3></div>
              <button type="button" onClick={() => setExecutionPreview(null)} className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900" aria-label="Đóng bước kiểm tra"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><p>Thao tác cuối sẽ điều khiển Chrome và đăng bài thật bằng tài khoản Facebook bên dưới. Một slot chỉ được claim một lần; trường hợp không xác minh được permalink sẽ không tự đăng lại.</p></div>
              <dl className="grid gap-4 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-2">
                <div><dt className="text-xs font-bold uppercase text-slate-500">Job</dt><dd className="mt-1 font-bold text-slate-900">{executionPreview.jobTitle}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-slate-500">Thời điểm</dt><dd className="mt-1 font-bold text-slate-900">{formatDate(executionPreview.scheduledAt)}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-slate-500">Group đích</dt><dd className="mt-1 font-bold text-slate-900">{executionPreview.targetName}</dd><a href={executionPreview.targetUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 break-all text-xs text-orange-700 hover:underline"><ExternalLink className="h-3.5 w-3.5 shrink-0" />{executionPreview.targetUrl}</a></div>
                <div><dt className="text-xs font-bold uppercase text-slate-500">Danh tính đăng</dt><dd className="mt-1 font-bold text-slate-900">{executionPreview.facebookAccountName ?? "Chưa xác định Facebook Account"}</dd><p className="mt-1 text-xs text-slate-500">{executionPreview.workerProfileName ?? "Chưa xác định Chrome Profile"} · {executionPreview.workerDeviceName ?? "Chưa xác định Worker"}</p></div>
                <div className="sm:col-span-2"><dt className="text-xs font-bold uppercase text-slate-500">Tracking URL</dt><dd className="mt-1 break-all font-mono text-xs text-slate-700">{executionPreview.trackingUrl ?? "Không có"}</dd></div>
              </dl>
              {!previewTrackingReady && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold leading-6 text-rose-800">Tracking URL chưa phải địa chỉ public. Hệ thống đã khóa đăng thật để tránh đưa localhost/private URL cho ứng viên.</div>}
              <div><p className="text-xs font-bold uppercase text-slate-500">Nội dung nguyên văn sẽ đăng</p><div className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800">{executionPreview.content}</div></div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-800"><input type="checkbox" checked={externalPostConfirmed} disabled={!previewTrackingReady} onChange={(event) => setExternalPostConfirmed(event.target.checked)} className="mt-0.5 h-5 w-5 accent-orange-600 disabled:cursor-not-allowed" /><span>Tôi đã kiểm tra đúng Group, tài khoản, nội dung và đồng ý đăng Facebook thật đúng một lần.</span></label>
            </div>
            <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white p-5 sm:flex-row sm:justify-end sm:px-6">
              <button type="button" onClick={() => setExecutionPreview(null)} className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-700">Chưa đăng</button>
              <button type="button" onClick={() => void dispatchExternalPost()} disabled={!previewTrackingReady || !externalPostConfirmed || isDispatching} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-black text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">{isDispatching ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}Xác nhận đăng thật một lần</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
