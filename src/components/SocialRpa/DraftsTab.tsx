"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { Eye, Loader2, RefreshCw, Search, Sparkles } from "lucide-react";
import { JobService } from "@/lib/services/job.service";
import { SocialService } from "@/lib/services/social.service";
import { JobListItemResponse } from "@/lib/types/job";
import { PostResult } from "@/lib/types/social";

type Platform = "Facebook" | "LinkedIn";

function formatSalary(from: number | null, to: number | null) {
  if (!from && !to) return "Thỏa thuận";
  const formatter = new Intl.NumberFormat("vi-VN", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  if (from && to) return `${formatter.format(from)} - ${formatter.format(to)}`;
  if (from) return `Từ ${formatter.format(from)}`;
  return `Đến ${formatter.format(to ?? 0)}`;
}

function formatDate(value: string | null) {
  if (!value) return "Chưa xuất bản";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Không thể tạo bản nháp.";
}

export default function DraftsTab() {
  const [jobs, setJobs] = useState<JobListItemResponse[]>([]);
  const [keyword, setKeyword] = useState("");
  const [platform, setPlatform] = useState<Platform>("Facebook");
  const [previews, setPreviews] = useState<Record<string, PostResult>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async (nextKeyword = "") => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await JobService.getJobs(1, 12, "ACTIVE", nextKeyword.trim() || undefined);
      setJobs(response.content);
    } catch (loadError) {
      setJobs([]);
      setError(loadError instanceof Error ? loadError.message : "Không tải được job đang active.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs("");
  }, [loadJobs]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadJobs(keyword);
  };

  const handlePreview = async (job: JobListItemResponse) => {
    setPreviewingId(job.id);
    setError(null);
    try {
      const detail = await JobService.getJobById(job.id);
      const result = await SocialService.previewPost({
        jobId: job.id,
        jdTitle: detail.title,
        jdContent: detail.description,
        location: detail.location ?? undefined,
        salary: formatSalary(detail.salaryFrom, detail.salaryTo),
        applyUrl: detail.applyUrl ?? undefined,
        targetUrls: [platform === "Facebook" ? "https://www.facebook.com/" : "https://www.linkedin.com/feed/"],
        draftOnly: true,
      });
      setPreviews((prev) => ({ ...prev, [job.id]: result }));
    } catch (previewError) {
      setError(getErrorMessage(previewError));
    } finally {
      setPreviewingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white/85 p-4 shadow-sm md:flex-row md:items-center md:justify-between"
      >
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
            placeholder="Tìm job để tạo bản nháp..."
            type="text"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
        <div className="flex w-full gap-2 md:w-auto">
          <select
            className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none"
            value={platform}
            onChange={(event) => setPlatform(event.target.value as Platform)}
          >
            <option value="Facebook">Facebook</option>
            <option value="LinkedIn">LinkedIn</option>
          </select>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#f97316] px-4 text-sm font-bold text-white transition hover:bg-[#ea580c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Tải job thật
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/85 shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">Job đang active</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">Kênh</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 text-center">Trạng thái</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                  <Loader2 className="mx-auto mb-3 h-5 w-5 animate-spin text-[#f97316]" />
                  Đang tải job từ backend...
                </td>
              </tr>
            ) : jobs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                  Chưa có job ACTIVE phù hợp để tạo bản nháp.
                </td>
              </tr>
            ) : (
              jobs.map((job) => {
                const preview = previews[job.id];
                return (
                  <React.Fragment key={job.id}>
                    <tr className="transition-colors hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <div className="mb-1 text-sm font-bold text-slate-800">{job.title}</div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{job.categoryName ?? "General"}</span>
                          <span>•</span>
                          <span>{job.location ?? "Remote"}</span>
                          <span>•</span>
                          <span>{formatSalary(job.salaryFrom, job.salaryTo)}</span>
                          <span>•</span>
                          <span>{formatDate(job.publishedAt)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                            platform === "Facebook" ? "bg-[#1877F2]/10 text-[#1877F2]" : "bg-[#0A66C2]/10 text-[#0A66C2]"
                          }`}
                        >
                          {platform}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            preview ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {preview ? "Draft ready" : "Ready for preview"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handlePreview(job)}
                          disabled={previewingId === job.id}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#f97316] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#ea580c] disabled:cursor-wait disabled:bg-slate-200 disabled:text-slate-500"
                        >
                          {previewingId === job.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                          {previewingId === job.id ? "Đang tạo..." : "AI Preview"}
                        </button>
                      </td>
                    </tr>
                    {preview?.generatedContent && (
                      <tr>
                        <td colSpan={4} className="bg-slate-50 px-6 py-4">
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                              <Eye className="h-4 w-4 text-[#f97316]" />
                              Generated draft
                            </div>
                            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{preview.generatedContent}</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
