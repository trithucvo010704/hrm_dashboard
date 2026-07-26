"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Megaphone,
  Radio,
  Sparkles,
} from "lucide-react";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import {
  CampaignPlanResponse,
  CampaignResponse,
  SocialTargetResponse,
} from "@/lib/types/social-campaign";
import { JobListItemResponse } from "@/lib/types/job";

const contentTemplate = `📣 TUYỂN DỤNG: {jobTitle}

🏢 {companyName}
📍 Địa điểm: {location}

👉 Xem chi tiết và ứng tuyển: {trackingUrl}`;

const steps = [
  { id: 1, label: "Vị trí" },
  { id: 2, label: "Mục tiêu & thời gian" },
  { id: 3, label: "Kênh đăng" },
  { id: 4, label: "Xem và duyệt" },
] as const;

function localIsoDate(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function dateAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localIsoDate(date);
}

function formatSchedule(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function targetTypeLabel(type: string) {
  if (type === "GROUP") return "Nhóm Facebook";
  if (type === "FANPAGE") return "Fanpage";
  if (type === "WALL") return "Trang cá nhân";
  return "Kênh khác";
}

interface CampaignWizardProps {
  jobs: JobListItemResponse[];
  targets: SocialTargetResponse[];
  onGoTargets?: () => void;
  onCreated: () => Promise<void>;
}

export default function CampaignWizard({
  jobs,
  targets,
  onGoTargets,
  onCreated,
}: CampaignWizardProps) {
  const [step, setStep] = useState(1);
  const [jobId, setJobId] = useState("");
  const [scheduleStart, setScheduleStart] = useState(dateAfter(1));
  const [scheduleEnd, setScheduleEnd] = useState(dateAfter(7));
  const [postsPerDay, setPostsPerDay] = useState(1);
  const [windowStart, setWindowStart] = useState("09:00");
  const [windowEnd, setWindowEnd] = useState("18:00");
  const [tone, setTone] = useState("Chuyên nghiệp, gần gũi");
  const [goal, setGoal] = useState("Thu hút ứng viên phù hợp và dẫn về trang ứng tuyển");
  const [contentInstructions, setContentInstructions] = useState("");
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [campaignName, setCampaignName] = useState("");
  const [minSpacingMinutes, setMinSpacingMinutes] = useState(60);
  const [isSaving, setIsSaving] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCampaign, setCreatedCampaign] = useState<CampaignResponse | null>(null);
  const [plan, setPlan] = useState<CampaignPlanResponse | null>(null);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === jobId),
    [jobId, jobs],
  );
  const readyTargets = useMemo(
    () => targets.filter((target) => target.readyForCampaign),
    [targets],
  );

  const canContinue = useMemo(() => {
    if (step === 1) return Boolean(jobId);
    if (step === 2) {
      return Boolean(scheduleStart && scheduleEnd)
        && scheduleEnd >= scheduleStart
        && postsPerDay >= 1
        && windowEnd > windowStart
        && goal.trim().length > 0;
    }
    if (step === 3) return selectedTargets.length > 0;
    return false;
  }, [goal, jobId, postsPerDay, scheduleEnd, scheduleStart, selectedTargets.length, step, windowEnd, windowStart]);

  const chooseJob = (value: string) => {
    setJobId(value);
    const job = jobs.find((item) => item.id === value);
    if (job) setCampaignName(`Tuyển ${job.title} · ${localIsoDate(new Date())}`);
  };

  const toggleTarget = (targetId: string) => {
    setSelectedTargets((current) => (
      current.includes(targetId)
        ? current.filter((id) => id !== targetId)
        : [...current, targetId]
    ));
  };

  const resetWizard = () => {
    setStep(1);
    setJobId("");
    setScheduleStart(dateAfter(1));
    setScheduleEnd(dateAfter(7));
    setPostsPerDay(1);
    setSelectedTargets([]);
    setContentInstructions("");
    setCampaignName("");
    setCreatedCampaign(null);
    setPlan(null);
    setError(null);
  };

  const createPlan = async () => {
    if (!selectedJob || selectedTargets.length === 0) return;
    setIsSaving(true);
    setError(null);
    let campaign = createdCampaign;
    try {
      if (!campaign) {
        campaign = await SocialCampaignService.createCampaign({
          jobId: selectedJob.id,
          name: campaignName.trim() || `Tuyển ${selectedJob.title}`,
          contentTemplate,
        });
        setCreatedCampaign(campaign);
      }

      const existingTargetIds = new Set(campaign.targets.map((target) => target.socialTargetId));
      const targetsToAdd = selectedTargets.filter((targetId) => !existingTargetIds.has(targetId));
      for (const socialTargetId of targetsToAdd) {
        const addedTarget = await SocialCampaignService.addCampaignTarget(campaign.id, { socialTargetId });
        campaign = {
          ...campaign,
          targets: [...campaign.targets, addedTarget],
        };
        setCreatedCampaign(campaign);
      }

      const generatedPlan = await SocialCampaignService.planCampaign(campaign.id, {
        scheduleStart,
        scheduleEnd,
        timezone: "Asia/Ho_Chi_Minh",
        postsPerDay,
        minSpacingMinutes,
        postingWindows: [{ startTime: windowStart, endTime: windowEnd }],
        excludedDates: [],
        socialTargetIds: selectedTargets,
        tone,
        goal,
        contentInstructions: contentInstructions.trim() || undefined,
        approvalMode: "WHOLE_PLAN",
      });
      setPlan(generatedPlan);
      setStep(4);
      await onCreated();
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Không thể tạo kế hoạch. Dữ liệu đã hoàn tất trước lỗi vẫn được giữ lại.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const approvePlan = async () => {
    if (!createdCampaign || !plan) return;
    setIsApproving(true);
    setError(null);
    try {
      const approved = await SocialCampaignService.approvePlan(
        createdCampaign.id,
        plan.revisionId,
      );
      setPlan(approved);
      await onCreated();
    } catch (approveError) {
      setError(approveError instanceof Error ? approveError.message : "Không duyệt được kế hoạch.");
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
            <Megaphone className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-black text-slate-900">Tạo chiến dịch đăng tuyển</h3>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              Chọn vị trí và mục tiêu; AI sẽ đề xuất lịch cùng nội dung để HR kiểm tra trước khi chạy.
            </p>
          </div>
        </div>

        <ol className="mt-5 grid grid-cols-4 gap-1" aria-label="Các bước tạo chiến dịch">
          {steps.map((item) => (
            <li key={item.id} className="min-w-0">
              <div className={`h-1.5 rounded-full ${item.id <= step ? "bg-orange-500" : "bg-slate-200"}`} />
              <p className={`mt-2 truncate text-[11px] font-bold sm:text-xs ${item.id === step ? "text-orange-700" : "text-slate-500"}`}>
                {item.id}. {item.label}
              </p>
            </li>
          ))}
        </ol>
      </header>

      <div className="min-h-[430px] p-5 sm:p-6">
        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold leading-6 text-rose-700">
            {error}
            {createdCampaign && (
              <Link href={`/dashboard/social-rpa/campaigns/${createdCampaign.id}`} className="ml-2 underline">
                Mở bản nháp đã lưu
              </Link>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <p className="text-base font-black text-slate-900">Bạn muốn tuyển vị trí nào?</p>
              <p className="mt-1 text-sm text-slate-500">Chỉ các tin đã công khai mới được dùng để tạo chiến dịch.</p>
            </div>
            {jobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
                <p className="font-bold text-slate-700">Chưa có tin tuyển dụng đang hoạt động.</p>
                <Link href="/dashboard/jobs" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-slate-900 px-4 text-sm font-bold text-white">
                  Mở danh sách tin tuyển dụng
                </Link>
              </div>
            ) : (
              <div className="grid gap-3">
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => chooseJob(job.id)}
                    className={`flex min-h-16 items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition ${jobId === job.id ? "border-orange-500 bg-orange-50 ring-2 ring-orange-100" : "border-slate-200 hover:border-orange-300"}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-black text-slate-900">{job.title}</span>
                      <span className="mt-1 block text-xs text-slate-500">{job.location || "Chưa cập nhật địa điểm"}</span>
                    </span>
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${jobId === job.id ? "border-orange-500 bg-orange-500 text-white" : "border-slate-300"}`}>
                      {jobId === job.id && <Check className="h-4 w-4" />}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="text-base font-black text-slate-900">Mục tiêu và thời gian</p>
              <p className="mt-1 text-sm text-slate-500">Mặc định chạy 7 ngày, mỗi ngày một bài trong giờ làm việc.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-slate-700">
                Bắt đầu
                <input type="date" value={scheduleStart} min={dateAfter(0)} onChange={(event) => setScheduleStart(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 font-medium" />
              </label>
              <label className="text-sm font-bold text-slate-700">
                Kết thúc
                <input type="date" value={scheduleEnd} min={scheduleStart} onChange={(event) => setScheduleEnd(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 font-medium" />
              </label>
              <label className="text-sm font-bold text-slate-700">
                Số bài mỗi ngày
                <select value={postsPerDay} onChange={(event) => setPostsPerDay(Number(event.target.value))} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 font-medium">
                  <option value={1}>1 bài/ngày</option>
                  <option value={2}>2 bài/ngày</option>
                  <option value={3}>3 bài/ngày</option>
                </select>
              </label>
              <label className="text-sm font-bold text-slate-700">
                Phong cách nội dung
                <select value={tone} onChange={(event) => setTone(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 font-medium">
                  <option>Chuyên nghiệp, gần gũi</option>
                  <option>Trẻ trung, năng động</option>
                  <option>Ngắn gọn, trực tiếp</option>
                  <option>Truyền cảm hứng</option>
                </select>
              </label>
            </div>
            <label className="block text-sm font-bold text-slate-700">
              Mục tiêu chiến dịch
              <textarea value={goal} onChange={(event) => setGoal(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium leading-6" />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Điều AI cần lưu ý <span className="font-medium text-slate-400">(không bắt buộc)</span>
              <textarea value={contentInstructions} onChange={(event) => setContentInstructions(event.target.value)} rows={3} placeholder="Ví dụ: Nhấn mạnh môi trường làm việc hybrid, không dùng quá nhiều biểu tượng…" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium leading-6" />
            </label>
            <details className="rounded-xl border border-slate-200 bg-slate-50">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-bold text-slate-700">
                Tùy chỉnh khung giờ đăng
                <ChevronDown className="h-4 w-4" />
              </summary>
              <div className="grid gap-3 border-t border-slate-200 p-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-600">Từ giờ<input type="time" value={windowStart} onChange={(event) => setWindowStart(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm" /></label>
                <label className="text-xs font-bold text-slate-600">Đến giờ<input type="time" value={windowEnd} onChange={(event) => setWindowEnd(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm" /></label>
                <label className="text-xs font-bold text-slate-600 sm:col-span-2">Khoảng cách tối thiểu giữa hai bài<input type="number" min={0} max={1440} value={minSpacingMinutes} onChange={(event) => setMinSpacingMinutes(Number(event.target.value))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm" /></label>
              </div>
            </details>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <p className="text-base font-black text-slate-900">Chọn nơi đăng tuyển</p>
              <p className="mt-1 text-sm text-slate-500">Chỉ kênh đã được hệ thống kiểm tra và sẵn sàng mới có thể chọn.</p>
            </div>
            {readyTargets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 px-5 py-10 text-center">
                <Radio className="mx-auto h-8 w-8 text-amber-600" />
                <p className="mt-3 font-bold text-amber-900">Chưa có kênh sẵn sàng đăng.</p>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-amber-800">Hãy kết nối Worker, tài khoản Facebook và kiểm tra quyền tham gia nhóm trước.</p>
                {onGoTargets && <button type="button" onClick={onGoTargets} className="mt-4 min-h-11 rounded-xl bg-slate-900 px-4 text-sm font-bold text-white">Thiết lập kênh đăng</button>}
              </div>
            ) : (
              <div className="grid gap-3">
                {readyTargets.map((target) => (
                  <label key={target.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 ${selectedTargets.includes(target.id) ? "border-orange-500 bg-orange-50" : "border-slate-200 hover:border-orange-300"}`}>
                    <input type="checkbox" checked={selectedTargets.includes(target.id)} onChange={() => toggleTarget(target.id)} className="mt-1 h-5 w-5 accent-orange-600" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-black text-slate-900">{target.name}</span>
                      <span className="mt-1 block text-xs font-medium text-slate-500">{targetTypeLabel(target.targetType)} · Đã kiểm tra, sẵn sàng đăng</span>
                    </span>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  </label>
                ))}
              </div>
            )}
            {targets.length > readyTargets.length && (
              <p className="text-xs leading-5 text-slate-500">
                {targets.length - readyTargets.length} kênh chưa đạt kiểm tra đã được ẩn khỏi lựa chọn.
                {onGoTargets && <button type="button" onClick={onGoTargets} className="ml-1 font-bold text-orange-700 underline">Xem và khắc phục</button>}
              </p>
            )}
          </div>
        )}

        {step === 4 && plan && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-base font-black text-slate-900">AI đã đề xuất {plan.slots.length} bài đăng</p>
                <p className="mt-1 text-sm text-slate-500">Kiểm tra nội dung và thời điểm trước khi duyệt toàn bộ kế hoạch.</p>
              </div>
              <span className={`rounded-full px-3 py-1.5 text-xs font-black ${plan.revisionStatus === "APPROVED" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>
                {plan.revisionStatus === "APPROVED" ? "Đã duyệt" : "Chờ HR duyệt"}
              </span>
            </div>
            <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1 custom-scrollbar">
              {plan.slots.map((slot) => (
                <article key={slot.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-black text-slate-900">{slot.targetName}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500"><CalendarDays className="h-3.5 w-3.5" />{formatSchedule(slot.scheduledAt)}</p>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{slot.content}</p>
                  {slot.warnings.length > 0 && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-800">{slot.warnings.join(" · ")}</p>}
                </article>
              ))}
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-800">
              Duyệt kế hoạch chỉ cho phép hệ thống xếp lịch. Mỗi lần đăng Facebook thật vẫn đi qua bước kiểm tra danh tính, nhóm đích và nội dung.
            </div>
          </div>
        )}
      </div>

      <footer className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          {step > 1 && step < 4 && (
            <button type="button" onClick={() => setStep((current) => current - 1)} disabled={isSaving} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 disabled:opacity-50">
              <ArrowLeft className="h-4 w-4" />Quay lại
            </button>
          )}
          {step === 4 && (
            <button type="button" onClick={resetWizard} className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700">
              Tạo chiến dịch khác
            </button>
          )}
        </div>
        {step < 3 && (
          <button type="button" onClick={() => setStep((current) => current + 1)} disabled={!canContinue} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-black text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">
            Tiếp tục<ArrowRight className="h-4 w-4" />
          </button>
        )}
        {step === 3 && (
          <button type="button" onClick={() => void createPlan()} disabled={!canContinue || isSaving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-black text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            AI lập kế hoạch
          </button>
        )}
        {step === 4 && plan && plan.revisionStatus !== "APPROVED" && (
          <button type="button" onClick={() => void approvePlan()} disabled={isApproving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-black text-white hover:bg-emerald-700 disabled:opacity-50">
            {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Duyệt toàn bộ kế hoạch
          </button>
        )}
        {step === 4 && createdCampaign && plan?.revisionStatus === "APPROVED" && (
          <Link href={`/dashboard/social-rpa/campaigns/${createdCampaign.id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-black text-white">
            Mở chiến dịch<ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </footer>
    </section>
  );
}
