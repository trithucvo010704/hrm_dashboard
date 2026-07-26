"use client";

import React, { useState } from "react";
import { Bot, Loader2, WandSparkles } from "lucide-react";
import { AiService } from "@/lib/services/ai.service";
import { JdBriefAnalysisResponse, JdGenerateResponse } from "@/lib/types/agent";
import { CategoryResponse, CreateJobRequest } from "@/lib/types/job";
import { formatSalaryRange } from "@/lib/formatters/salary";

interface AiJdGeneratorProps {
  currentData: CreateJobRequest;
  analysis: JdBriefAnalysisResponse | null;
  categories: CategoryResponse[];
  onBriefAnalyzed: (data: JdBriefAnalysisResponse) => void;
  onAiSuccess: (data: JdGenerateResponse) => void;
  onGeneratingChange?: (isGenerating: boolean) => void;
  className?: string;
  children?: React.ReactNode;
}

const levelOptions = ["Intern", "Fresher", "Junior", "Middle", "Senior", "Lead", "Manager"];

function getSalaryRange(analysis: JdBriefAnalysisResponse): string {
  if (analysis.salaryType === "NEGOTIABLE") return "Thỏa thuận";
  if (analysis.salaryType === "RANGE") {
    return formatSalaryRange(
      analysis.salaryFrom,
      analysis.salaryTo,
      analysis.salaryUnit || "VND",
    );
  }
  return "Chưa xác định";
}

export function AiJdGenerator({
  currentData,
  analysis,
  categories,
  onBriefAnalyzed,
  onAiSuccess,
  onGeneratingChange,
  className = "",
  children,
}: AiJdGeneratorProps) {
  const [requestText, setRequestText] = useState(analysis?.originalBrief ?? "");
  const [levelOverride, setLevelOverride] = useState("");
  const [language, setLanguage] = useState<"vi" | "en">(analysis?.language ?? "vi");
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setBusy = (busy: boolean) => {
    onGeneratingChange?.(busy);
  };

  const handleGenerate = async () => {
    const normalizedRequest = requestText.trim();
    if (normalizedRequest.length < 10) {
      setError("Hãy mô tả rõ vị trí hoặc yêu cầu chính (ít nhất 10 ký tự).");
      return;
    }

    setIsGenerating(true);
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      // Đây là một thao tác duy nhất với HR. Backend vẫn tách bước phân tích
      // để mọi dữ kiện và category được kiểm chứng trước khi chuyển cho JD Writer.
      const analyzed = await AiService.analyzeJobBrief(normalizedRequest);
      onBriefAnalyzed(analyzed);

      const effectiveCategoryId = analyzed.categoryId || currentData.categoryId;
      const selectedCategory = categories.find(
        (category) => category.id === effectiveCategoryId,
      );
      if (!selectedCategory) {
        throw new Error(
          analyzed.warnings?.[0]
            || "AI chưa xác định được ngành nghề hợp lệ. Hãy bổ sung ngành nghề trong yêu cầu rồi thử lại.",
        );
      }

      const response = await AiService.generateJd({
        keyword: analyzed.title.trim(),
        level: levelOverride || analyzed.level || "",
        yearsOfExperience: analyzed.yearsOfExperience ?? currentData.yoe,
        vacancyCount: analyzed.vacancyCount ?? currentData.vacancyCount ?? 1,
        jobType: analyzed.jobType || currentData.workTime || "",
        categoryId: selectedCategory.id,
        industry: selectedCategory.name,
        additionalRequirements: analyzed.additionalRequirements.join("; "),
        rawRequest: normalizedRequest,
        salaryRange: getSalaryRange(analyzed),
        location: analyzed.location || currentData.location || "",
        language,
      });
      onAiSuccess(response);
      setMessage(`Đã tạo bản nháp JD cho “${response.title}”. Hãy đọc và chỉnh ở Preview.`);
    } catch (generateError) {
      const nextMessage = generateError instanceof Error ? generateError.message : String(generateError);
      setError(`Không tạo được bản nháp JD: ${nextMessage}`);
    } finally {
      setIsGenerating(false);
      setBusy(false);
    }
  };

  return (
    <section className={`flex min-h-0 flex-col rounded-2xl border border-glass-border bg-white shadow-sm ${className}`}>
      <div className="flex items-center justify-between border-b border-glass-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#006398]/10 text-[#006398]">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">Nhu cầu tuyển dụng</h2>
            <p className="mt-0.5 text-xs font-medium text-text-muted">
              Viết như cách bạn giao việc cho một HR.
            </p>
          </div>
        </div>
        <WandSparkles className="h-5 w-5 text-primary" aria-hidden="true" />
      </div>

      <div className="space-y-4 p-5">
        <label className="block space-y-2" htmlFor="job-hiring-brief">
          <span className="text-sm font-bold text-on-surface">Bạn đang cần tuyển ai? *</span>
          <textarea
            id="job-hiring-brief"
            value={requestText}
            onChange={(event) => {
              setRequestText(event.target.value);
              setMessage(null);
              setError(null);
            }}
            rows={6}
            maxLength={3000}
            className="w-full resize-y rounded-2xl border border-glass-border bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#006398] focus:ring-2 focus:ring-[#006398]/20"
            placeholder="Ví dụ: Tuyển AI senior 5 năm kinh nghiệm, lương thỏa thuận. Làm sản phẩm chatbot B2B tại Hà Nội, hybrid; ưu tiên từng triển khai hệ thống LLM production."
          />
          <div className="flex items-center justify-between gap-4 text-[11px] text-text-muted">
            <span>Đây là thông tin duy nhất bắt buộc để AI bắt đầu soạn JD.</span>
            <span>{requestText.length}/3000</span>
          </div>
        </label>

        <details className="rounded-xl border border-glass-border bg-slate-50/70">
          <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-on-surface">
            Tùy chọn nội dung nâng cao
          </summary>
          <div className="grid gap-3 border-t border-glass-border p-4 sm:grid-cols-2">
            <label className="space-y-1.5" htmlFor="job-level">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Cấp bậc</span>
              <select
                id="job-level"
                value={levelOverride}
                onChange={(event) => setLevelOverride(event.target.value)}
                className="w-full rounded-xl border border-glass-border bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#006398]/20"
              >
                <option value="">AI tự xác định</option>
                {levelOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5" htmlFor="job-language">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Ngôn ngữ JD</span>
              <select
                id="job-language"
                value={language}
                onChange={(event) => setLanguage(event.target.value === "en" ? "en" : "vi")}
                className="w-full rounded-xl border border-glass-border bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#006398]/20"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>
        </details>

        {children}

        {error && (
          <div role="alert" aria-live="assertive" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || categories.length === 0}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006398] px-4 text-sm font-bold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#004f7a] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
          {isGenerating ? "AI đang phân tích và soạn JD..." : "Tạo bản nháp JD bằng AI"}
        </button>

        {message && (
          <div role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            {message}
          </div>
        )}
      </div>
    </section>
  );
}
