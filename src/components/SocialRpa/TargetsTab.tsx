"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Globe2, Loader2, Plus, RefreshCw, Search, Share2, ToggleLeft, UsersRound } from "lucide-react";
import { SocialCampaignService } from "@/lib/services/social-campaign.service";
import { CreateSocialTargetRequest, SocialTargetResponse, SocialTargetType } from "@/lib/types/social-campaign";
import SocialRpaStatCard from "./SocialRpaStatCard";

const targetOptions: { value: SocialTargetType; label: string }[] = [
  { value: "FANPAGE", label: "Fanpage" },
  { value: "GROUP", label: "Facebook Group" },
  { value: "WALL", label: "Wall cá nhân" },
  { value: "CUSTOM", label: "Custom source" },
];

function targetIcon(type: SocialTargetType) {
  if (type === "GROUP") return UsersRound;
  if (type === "CUSTOM") return Globe2;
  return Share2;
}

function typeBadge(type: SocialTargetType) {
  if (type === "FANPAGE") return "bg-[#1877F2]/10 text-[#1877F2]";
  if (type === "GROUP") return "bg-orange-100 text-[#f97316]";
  if (type === "WALL") return "bg-emerald-100 text-emerald-700";
  return "bg-slate-100 text-slate-600";
}

function isFacebookGroupUrl(value?: string) {
  if (!value) return false;
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    const isFacebook = host === "facebook.com" || host === "www.facebook.com" || host.endsWith(".facebook.com");
    return isFacebook && /^\/groups\/[^/]+\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

export default function TargetsTab() {
  const [targets, setTargets] = useState<SocialTargetResponse[]>([]);
  const [form, setForm] = useState<CreateSocialTargetRequest>({
    platform: "FACEBOOK",
    targetType: "GROUP",
    name: "",
    targetUrl: "",
    externalId: "",
    accessToken: "",
    active: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [scanningTargetId, setScanningTargetId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setTargets(await SocialCampaignService.listTargets());
    } catch (loadError) {
      setTargets([]);
      setError(loadError instanceof Error ? loadError.message : "Không tải được target.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = useMemo(() => ({
    total: targets.length,
    groups: targets.filter((target) => target.targetType === "GROUP").length,
    pages: targets.filter((target) => target.targetType === "FANPAGE").length,
    active: targets.filter((target) => target.active).length,
  }), [targets]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (form.targetType === "GROUP" && !isFacebookGroupUrl(form.targetUrl)) {
        throw new Error("Facebook Group URL phải có dạng https://www.facebook.com/groups/{id-or-slug}");
      }
      await SocialCampaignService.createTarget({
        ...form,
        name: form.name.trim(),
        targetUrl: form.targetUrl?.trim(),
        externalId: form.externalId?.trim(),
        accessToken: form.accessToken?.trim(),
      });
      setForm({
        platform: "FACEBOOK",
        targetType: "GROUP",
        name: "",
        targetUrl: "",
        externalId: "",
        accessToken: "",
        active: true,
      });
      await refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Không tạo được target.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleScan = async (target: SocialTargetResponse) => {
    setScanningTargetId(target.id);
    setError(null);
    setNotice(null);
    try {
      const result = await SocialCampaignService.scanTarget(target.id, {
        maxPosts: 20,
        maxDurationSeconds: 120,
        maxEmptyScrollRounds: 4,
      });
      setNotice(`Đã dispatch scan group. Worker job: ${result.workerJobId} (${result.status}).`);
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Không dispatch được scan group.");
    } finally {
      setScanningTargetId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SocialRpaStatCard icon={Globe2} label="Tổng target" value={String(stats.total)} hint="Nguồn đăng và tracking" tone="orange" />
        <SocialRpaStatCard icon={Share2} label="Fanpage" value={String(stats.pages)} hint="Đăng qua Graph API" tone="blue" />
        <SocialRpaStatCard icon={UsersRound} label="Group" value={String(stats.groups)} hint="Đăng qua worker" tone="green" />
        <SocialRpaStatCard icon={ToggleLeft} label="Active" value={String(stats.active)} hint="Sẵn sàng chọn campaign" tone="slate" />
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{notice}</div>}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white/85 p-5 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-black text-slate-900">Thêm social target</h3>
            <p className="mt-1 text-sm text-slate-500">Fanpage dùng Graph API, group/wall sẽ đẩy xuống worker.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Loại target</label>
              <select
                value={form.targetType}
                onChange={(event) => setForm((prev) => ({ ...prev, targetType: event.target.value as SocialTargetType }))}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#f97316]/30"
              >
                {targetOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Tên hiển thị</label>
              <input
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="VD: Group Java Việt Nam"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Target URL</label>
              <input
                value={form.targetUrl}
                onChange={(event) => setForm((prev) => ({ ...prev, targetUrl: event.target.value }))}
                placeholder="https://www.facebook.com/groups/..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
                required={form.targetType !== "FANPAGE"}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">External ID</label>
              <input
                value={form.externalId}
                onChange={(event) => setForm((prev) => ({ ...prev, externalId: event.target.value }))}
                placeholder="Page ID hoặc ghi chú nguồn"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
              />
            </div>

            {form.targetType === "FANPAGE" && (
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Page access token</label>
                <input
                  value={form.accessToken}
                  onChange={(event) => setForm((prev) => ({ ...prev, accessToken: event.target.value }))}
                  placeholder="Có thể để trống nếu backend đã có token business"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
                />
              </div>
            )}

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(event) => setForm((prev) => ({ ...prev, active: event.target.checked }))}
                className="h-4 w-4 accent-[#f97316]"
              />
              Active target
            </label>

            <button disabled={isSaving} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-[#ea580c] disabled:opacity-60">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Lưu target
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white/85 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h3 className="text-lg font-black text-slate-900">Target đã cấu hình</h3>
              <p className="text-sm text-slate-500">Dữ liệu thật từ `/api/social-targets`.</p>
            </div>
            <button onClick={() => void refresh()} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#f97316] hover:text-[#f97316]">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
            {isLoading ? (
              <div className="col-span-full py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#f97316]" />Đang tải target...</div>
            ) : targets.length === 0 ? (
              <div className="col-span-full py-12 text-center text-sm text-slate-500">Chưa có target nào. Hãy thêm group/wall/fanpage đầu tiên.</div>
            ) : targets.map((target) => {
              const Icon = targetIcon(target.targetType);
              return (
                <article key={target.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-[#f97316] shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="truncate font-black text-slate-900">{target.name}</h4>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${typeBadge(target.targetType)}`}>{target.targetType}</span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">{target.targetUrl || target.externalId || "Graph API target"}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                        <span className={target.active ? "text-emerald-600" : "text-slate-400"}>{target.active ? "Active" : "Inactive"}</span>
                        <span className="text-slate-300">•</span>
                        <span className={target.hasAccessToken ? "text-emerald-600" : "text-slate-500"}>{target.hasAccessToken ? "Token ready" : "No token"}</span>
                      </div>
                      {target.targetType === "GROUP" && (
                        <button
                          type="button"
                          onClick={() => void handleScan(target)}
                          disabled={scanningTargetId === target.id || !target.active}
                          className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-orange-200 bg-white px-3 text-xs font-bold text-[#f97316] hover:border-[#f97316] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {scanningTargetId === target.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                          Scan group
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
