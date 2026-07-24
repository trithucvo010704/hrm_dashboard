"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, Copy, ExternalLink, Loader2, Megaphone, Plus, RefreshCw, Send, Target } from "lucide-react";
import { JobService } from "@/lib/services/job.service";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import { CampaignResponse, SocialTargetResponse } from "@/lib/types/social-campaign";
import { JobListItemResponse } from "@/lib/types/job";
import SocialRpaStatCard from "./SocialRpaStatCard";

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
  if (status === "DISPATCHED" || status === "PENDING_WORKER" || status === "PENDING_DEVICE") return "bg-orange-100 text-[#f97316]";
  return "bg-slate-100 text-slate-600";
}

const defaultTemplate = `[TUYEN DUNG] {jobTitle}

{companyName}
Dia diem: {location}

Ung tuyen tai: {trackingUrl}`;

interface CampaignsTabProps {
  onGoTargets?: () => void;
}

export default function CampaignsTab({ onGoTargets }: CampaignsTabProps) {
  const [campaigns, setCampaigns] = useState<CampaignResponse[]>([]);
  const [jobs, setJobs] = useState<JobListItemResponse[]>([]);
  const [targets, setTargets] = useState<SocialTargetResponse[]>([]);
  const [jobId, setJobId] = useState("");
  const [name, setName] = useState("");
  const [contentTemplate, setContentTemplate] = useState(defaultTemplate);
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [campaignResult, jobResult, targetResult] = await Promise.allSettled([
      SocialCampaignService.listCampaigns(),
      JobService.getJobs(1, 50, "ACTIVE"),
      SocialCampaignService.listTargets(),
    ]);
    setCampaigns(campaignResult.status === "fulfilled" ? campaignResult.value : []);
    setJobs(jobResult.status === "fulfilled" ? jobResult.value.content : []);
    setTargets(targetResult.status === "fulfilled" ? targetResult.value.filter((target) => target.active) : []);
    if (campaignResult.status === "rejected") {
      setError(campaignResult.reason instanceof Error ? campaignResult.reason.message : "Không tải được campaign.");
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = useMemo(() => {
    const totalTargets = campaigns.reduce((sum, campaign) => sum + campaign.targets.length, 0);
    const published = campaigns.filter((campaign) => campaign.status === "PUBLISHED").length;
    const dispatched = campaigns.flatMap((campaign) => campaign.targets).filter((targetItem) => ["DISPATCHED", "PENDING_WORKER", "PENDING_DEVICE"].includes(targetItem.status)).length;
    return { total: campaigns.length, published, totalTargets, dispatched };
  }, [campaigns]);

  const readyTargets = useMemo(
    () => targets.filter((target) => target.readyForCampaign),
    [targets],
  );

  const toggleTarget = (targetId: string) => {
    if (!targets.some((target) => target.id === targetId && target.readyForCampaign)) return;
    setSelectedTargets((prev) => prev.includes(targetId) ? prev.filter((id) => id !== targetId) : [...prev, targetId]);
  };

  const toggleAllTargets = () => {
    setSelectedTargets((prev) => prev.length === readyTargets.length ? [] : readyTargets.map((target) => target.id));
  };

  const handleCreateCampaign = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalidTarget = selectedTargets
      .map((targetId) => targets.find((target) => target.id === targetId))
      .find((target) => !target?.readyForCampaign);
    if (invalidTarget) {
      setError(invalidTarget.readinessMessage || "Target chưa sẵn sàng để tạo campaign.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const campaign = await SocialCampaignService.createCampaign({
        jobId,
        name: name.trim(),
        contentTemplate,
      });
      await Promise.all(selectedTargets.map((socialTargetId) => SocialCampaignService.addCampaignTarget(campaign.id, { socialTargetId })));
      setJobId("");
      setName("");
      setContentTemplate(defaultTemplate);
      setSelectedTargets([]);
      await refresh();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Không tạo được campaign.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SocialRpaStatCard icon={Megaphone} label="Campaign" value={String(stats.total)} hint="Chiến dịch đăng job" tone="orange" />
        <SocialRpaStatCard icon={Send} label="Published" value={String(stats.published)} hint="Đã publish campaign" tone="green" />
        <SocialRpaStatCard icon={Target} label="Targets" value={String(stats.totalTargets)} hint="Nguồn tracking đã gắn" tone="blue" />
        <SocialRpaStatCard icon={BarChart3} label="Worker queue" value={String(stats.dispatched)} hint="Đang chờ hoặc đã dispatch" tone="slate" />
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[460px_minmax(0,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white/85 p-5 shadow-sm">
          <h3 className="text-lg font-black text-slate-900">Tạo campaign đăng job</h3>
          <p className="mt-1 text-sm text-slate-500">Chọn job ACTIVE, chọn target, backend sẽ sinh tracking link riêng.</p>

          <form onSubmit={handleCreateCampaign} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Job active</label>
              <select
                value={jobId}
                onChange={(event) => {
                  setJobId(event.target.value);
                  const selectedJob = jobs.find((job) => job.id === event.target.value);
                  if (selectedJob && !name) setName(`Campaign - ${selectedJob.title}`);
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#f97316]/30"
                required
              >
                <option value="">Chọn job để đăng</option>
                {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Tên campaign</label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Campaign tuyển Java Fresher tháng 7"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Content template</label>
              <textarea
                value={contentTemplate}
                onChange={(event) => setContentTemplate(event.target.value)}
                rows={7}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-[#f97316]/30"
              />
              <p className="mt-1 text-xs text-slate-500">Token hỗ trợ: {"{jobTitle}"}, {"{companyName}"}, {"{location}"}, {"{trackingUrl}"}.</p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-xs font-bold uppercase text-slate-500">Targets</label>
                {readyTargets.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleAllTargets}
                    className="text-xs font-bold text-[#f97316] hover:underline"
                  >
                    {selectedTargets.length === readyTargets.length ? "Bỏ chọn tất cả" : "Chọn tất cả target sẵn sàng"}
                  </button>
                )}
              </div>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2 custom-scrollbar">
                {targets.length === 0 ? (
                  <div className="px-2 py-6 text-center">
                    <p className="text-sm font-semibold text-slate-600">Chưa có active target.</p>
                    <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-500">Tạo group, wall, fanpage hoặc custom source trước khi tạo campaign.</p>
                    {onGoTargets && (
                      <button
                        type="button"
                        onClick={onGoTargets}
                        className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        Tạo target ngay
                      </button>
                    )}
                  </div>
                ) : targets.map((target) => (
                  <label
                    key={target.id}
                    className={`flex items-start gap-3 rounded-lg bg-white px-3 py-3 text-sm font-semibold shadow-sm ${target.readyForCampaign ? "cursor-pointer text-slate-700" : "cursor-not-allowed text-slate-400"}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTargets.includes(target.id)}
                      disabled={!target.readyForCampaign}
                      onChange={() => toggleTarget(target.id)}
                      className="h-4 w-4 accent-[#f97316]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{target.name}</span>
                      <span className={`mt-1 block text-xs font-medium ${target.readyForCampaign ? "text-emerald-600" : "text-amber-700"}`}>
                        {target.readyForCampaign
                          ? "Sẵn sàng đăng"
                          : target.readinessMessage || `${target.connectionStatus} · ${target.permissionStatus}`}
                      </span>
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-500">{target.targetType}</span>
                  </label>
                ))}
              </div>
            </div>

            <button disabled={isSaving || !jobId || selectedTargets.length === 0} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-[#ea580c] disabled:cursor-not-allowed disabled:opacity-60">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Tạo campaign
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white/85 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h3 className="text-lg font-black text-slate-900">Campaign hiện có</h3>
              <p className="text-sm text-slate-500">Tạo lịch AI, HR duyệt revision rồi scheduler mới được phép thực thi.</p>
            </div>
            <button onClick={() => void refresh()} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#f97316] hover:text-[#f97316]">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Campaign</th>
                  <th className="px-5 py-3">Targets</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Published</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#f97316]" />Đang tải campaign...</td></tr>
                ) : campaigns.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">Chưa có campaign nào.</td></tr>
                ) : campaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-black text-slate-900">{campaign.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{campaign.jobTitle}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {campaign.targets.slice(0, 3).map((targetItem) => (
                          <span key={targetItem.id} className={`rounded-md px-2 py-1 text-[11px] font-bold ${statusClass(targetItem.status)}`}>
                            {targetItem.targetName}
                          </span>
                        ))}
                        {campaign.targets.length > 3 && <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500">+{campaign.targets.length - 3}</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(campaign.status)}`}>{campaign.status}</span></td>
                    <td className="px-5 py-4 text-sm text-slate-500">{formatDate(campaign.publishedAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {campaign.targets[0]?.trackingUrl && (
                          <button onClick={() => navigator.clipboard.writeText(campaign.targets[0].trackingUrl ?? "")} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#f97316]">
                            <Copy className="h-4 w-4" />
                          </button>
                        )}
                        <Link href={`/dashboard/social-rpa/campaigns/${campaign.id}`} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#f97316]">
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link href={`/dashboard/social-rpa/campaigns/${campaign.id}`} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#f97316] px-3 text-xs font-bold text-white hover:bg-[#ea580c]">
                          <Send className="h-3.5 w-3.5" />
                          Lập kế hoạch
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
