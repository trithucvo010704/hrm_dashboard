"use client";

import React, { useState } from "react";
import { Bot, Loader2, Sparkles, WandSparkles } from "lucide-react";
import { AiService } from "@/lib/services/ai.service";
import { JdGenerateResponse } from "@/lib/types/agent";
import { CreateJobRequest } from "@/lib/types/job";
import { formatSalaryRange } from "@/lib/formatters/salary";
import { CategoryService } from "@/lib/services/category.service";
import { CategoryResponse } from "@/lib/types/job";

interface AiJdGeneratorProps {
  currentData: CreateJobRequest;
  onAiSuccess: (data: JdGenerateResponse) => void;
  onTitleChange?: (title: string) => void;
  onGeneratingChange?: (isGenerating: boolean) => void;
  className?: string;
}

const levelOptions = ["Intern", "Junior", "Middle", "Senior", "Lead", "Manager"];

export function AiJdGenerator({ currentData, onAiSuccess, onTitleChange, onGeneratingChange, className = "" }: AiJdGeneratorProps) {
  const [level, setLevel] = useState("Senior");
  const [language, setLanguage] = useState("vi");
  const [requirements, setRequirements] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);

  React.useEffect(() => {
    CategoryService.getCategories()
      .then(setCategories)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Không tải được ngành nghề."));
  }, []);

  const handleGenerate = async () => {
    const selectedCategory = categories.find((category) => category.id === currentData.categoryId);
    if (!selectedCategory) {
      setError("Hãy chọn một ngành nghề hợp lệ từ dữ liệu hệ thống trước khi sinh JD.");
      return;
    }
    setIsGenerating(true);
    onGeneratingChange?.(true);
    setMessage(null);
    setError(null);

    try {
      const response = await AiService.generateJd({
        keyword: currentData.title,
        level,
        jobType: currentData.workTime || "Full-time",
        categoryId: selectedCategory.id,
        industry: selectedCategory.name,
        rawRequest: requirements.trim() || undefined,
        additionalRequirements: requirements.trim() || undefined,
        existingDescription: currentData.description || undefined,
        salaryRange: formatSalaryRange(currentData.salaryFrom, currentData.salaryTo, currentData.unit),
        location: currentData.location,
        language,
      });
      onAiSuccess(response);
      setMessage(`Đã sinh JD cho "${response.title || currentData.title}". Kiểm tra bản xem trước bên phải.`);
    } catch (generateError) {
      const nextMessage = generateError instanceof Error ? generateError.message : String(generateError);
      setError(`Không sinh được JD: ${nextMessage}`);
    } finally {
      setIsGenerating(false);
      onGeneratingChange?.(false);
    }
  };

  return (
    <section className={`border-r border-glass-border bg-[#f8f9ff]/70 backdrop-blur-sm flex flex-col min-h-0 ${className}`}>
      <div className="p-4 border-b border-glass-border flex items-center justify-between bg-white/70">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#006398]/10 flex items-center justify-center text-[#006398]">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-on-surface">AI JD Generator</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-[#006c49] rounded-full" />
              <span className="text-[10px] text-[#006c49] font-bold uppercase tracking-wider">Gọi AI thật</span>
            </div>
          </div>
        </div>
        <WandSparkles className="h-5 w-5 text-primary" />
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
        {onTitleChange && (
          <label className="block space-y-1.5">
            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Chức danh cần tạo JD</span>
            <input
              value={currentData.title}
              onChange={(event) => onTitleChange(event.target.value)}
              className="w-full rounded-xl border border-glass-border bg-white px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-[#006398]/20"
              placeholder="Ví dụ: Senior AI Engineer"
            />
          </label>
        )}
        <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-sm leading-6 text-[#783200]">
          Nhập thông tin vị trí ở cột trái, thêm yêu cầu đặc biệt ở đây rồi bấm sinh JD. AI sẽ dùng business đang đăng nhập để lấy company context.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Cấp bậc</span>
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="w-full bg-white border border-glass-border rounded-xl px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#006398]/20"
            >
              {levelOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Ngôn ngữ</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="w-full bg-white border border-glass-border rounded-xl px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#006398]/20"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || !currentData.title.trim() || !categories.some((category) => category.id === currentData.categoryId)}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#006398] px-4 text-sm font-bold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#004f7a] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {isGenerating ? "Đang sinh JD..." : "Sinh JD bằng AI"}
        </button>

        <label className="space-y-1.5 block">
          <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Yêu cầu bổ sung cho AI</span>
          <textarea
            value={requirements}
            onChange={(event) => setRequirements(event.target.value)}
            rows={5}
            className="w-full resize-none bg-white border border-glass-border rounded-xl px-4 py-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-[#006398]/20 custom-scrollbar"
            placeholder="VD: Hook mở đầu thật cuốn, tech stack Java/Spring Boot/AI, hybrid ở TP.HCM, 3 vòng phỏng vấn, lương theo triệu VNĐ/tháng..."
          />
        </label>

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

      </div>
    </section>
  );
}
