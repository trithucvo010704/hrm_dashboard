import React from 'react';
import { JdBriefAnalysisResponse } from '@/lib/types/agent';
import { CreateJobRequest, CategoryResponse } from '@/lib/types/job';

interface JobInputFormProps {
  data: CreateJobRequest;
  analysis: JdBriefAnalysisResponse | null;
  categories: CategoryResponse[];
  loadingCategories: boolean;
  categoryError: string | null;
  showValidation?: boolean;
  onChange: (field: keyof CreateJobRequest, value: unknown) => void;
  className?: string;
}

function salarySummary(analysis: JdBriefAnalysisResponse | null): string {
  if (!analysis || analysis.salaryType === 'UNSPECIFIED') return 'Chưa nêu trong nhu cầu';
  if (analysis.salaryType === 'NEGOTIABLE') return 'Thỏa thuận';
  if (analysis.salaryFrom != null && analysis.salaryTo != null) {
    return `${analysis.salaryFrom}–${analysis.salaryTo} triệu VNĐ/tháng`;
  }
  return 'Cần HR kiểm tra';
}

export function JobInputForm({
  data,
  analysis,
  categories,
  loadingCategories,
  categoryError,
  showValidation = false,
  onChange,
  className = '',
}: JobInputFormProps) {
  const titleInvalid = showValidation && data.title.trim().length < 2;
  const categoryInvalid = showValidation && !data.categoryId;
  const vacancyInvalid = showValidation
    && (!Number.isInteger(data.vacancyCount) || data.vacancyCount < 1);
  const invalidRequiredCount = [titleInvalid, categoryInvalid, vacancyInvalid]
    .filter(Boolean).length;

  return (
    <section className={`min-h-0 rounded-2xl border border-glass-border bg-white p-5 shadow-sm lg:p-6 ${className}`}>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-on-surface">
            {analysis ? 'Thông tin AI đã dùng' : 'Thông tin vị trí'}
          </h2>
          <p className="mt-1 text-xs font-medium text-text-muted">
            {analysis
              ? 'Bạn có thể chỉnh lại dữ liệu này và nội dung Preview trước khi lưu Job.'
              : 'Bạn có thể nhập thủ công, hoặc để AI điền từ nhu cầu tuyển dụng.'}
          </p>
          <p className="mt-2 text-[11px] font-semibold leading-5 text-[#006398]">
            Dấu * là bắt buộc trước khi lưu nháp. Các trường còn lại có thể bổ sung sau,
            nhưng địa điểm và hình thức làm việc phải đầy đủ trước khi publish.
          </p>
        </div>
        {analysis && (
          <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            Đã phân tích
          </span>
        )}
      </div>

      {analysis?.warnings?.length ? (
        <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs font-black uppercase tracking-wider text-amber-800">Cần HR kiểm tra</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
            {analysis.warnings.map((warning) => <li key={warning}>{warning}</li>)}
          </ul>
        </div>
      ) : null}

      {invalidRequiredCount > 0 && (
        <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          Còn {invalidRequiredCount} trường bắt buộc cần bổ sung trước khi lưu nháp.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5" htmlFor="job-title">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Chức danh công việc *
          </span>
          <input
            id="job-title"
            aria-invalid={titleInvalid}
            aria-describedby={titleInvalid ? 'job-title-error' : undefined}
            className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold outline-none transition-all focus:ring-2 ${
              titleInvalid
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-glass-border focus:border-primary focus:ring-primary/20'
            }`}
            type="text"
            value={data.title}
            onChange={(event) => onChange('title', event.target.value)}
            placeholder="Ví dụ: Senior AI Engineer"
          />
          {titleInvalid && (
            <p id="job-title-error" className="text-xs font-semibold text-rose-700">
              AI chưa xác định được chức danh. Hãy nhập chức danh trước khi lưu nháp.
            </p>
          )}
        </label>

        <label className="space-y-1.5" htmlFor="job-vacancy-count">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Số lượng tuyển *
          </span>
          <div className="relative">
            <input
              id="job-vacancy-count"
              aria-invalid={vacancyInvalid}
              aria-describedby={vacancyInvalid ? 'job-vacancy-error' : undefined}
              className={`w-full rounded-xl border bg-white px-4 py-2.5 pr-16 text-sm font-semibold outline-none transition-all focus:ring-2 ${
                vacancyInvalid
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-glass-border focus:border-primary focus:ring-primary/20'
              }`}
              type="number"
              min={1}
              max={999}
              step={1}
              required
              value={data.vacancyCount}
              onChange={(event) => onChange(
                'vacancyCount',
                event.target.value ? Number(event.target.value) : 1,
              )}
            />
            <span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-xs font-bold text-text-muted">
              vị trí
            </span>
          </div>
          {vacancyInvalid && (
            <p id="job-vacancy-error" className="text-xs font-semibold text-rose-700">
              Số lượng tuyển phải là số nguyên từ 1 đến 999.
            </p>
          )}
        </label>

        <label className="space-y-1.5 sm:col-span-2" htmlFor="job-category">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Ngành nghề tuyển dụng *
          </span>
          <select
            id="job-category"
            required
            aria-invalid={categoryInvalid}
            aria-describedby={categoryInvalid ? 'job-category-required-error' : undefined}
            className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold outline-none transition-all focus:ring-2 ${
              categoryInvalid
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-glass-border focus:border-primary focus:ring-primary/20'
            }`}
            value={data.categoryId || ''}
            onChange={(event) => onChange('categoryId', event.target.value)}
            disabled={loadingCategories}
          >
            <option value="">
              {loadingCategories ? 'Đang tải ngành nghề...' : 'Chọn ngành nghề từ dữ liệu hệ thống'}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.scope === 'COMPANY' ? '[Công ty] ' : ''}
                {category.name}
              </option>
            ))}
          </select>
          {categoryInvalid && (
            <p id="job-category-required-error" className="text-xs font-semibold text-rose-700">
              AI chưa xác định được ngành nghề. Hãy chọn một giá trị từ dữ liệu hệ thống.
            </p>
          )}
          {categoryError && (
            <p role="alert" className="text-xs font-semibold text-rose-700">{categoryError}</p>
          )}
          {!loadingCategories && !categoryError && categories.length === 0 && (
            <p role="alert" className="text-xs font-semibold text-rose-700">
              Chưa có ngành nghề đang hoạt động trong database.
            </p>
          )}
        </label>

        <label className="space-y-1.5" htmlFor="job-location">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Địa điểm
          </span>
          <input
            id="job-location"
            className="w-full rounded-xl border border-glass-border bg-white px-4 py-2.5 text-sm font-medium outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
            type="text"
            value={data.location || ''}
            onChange={(event) => onChange('location', event.target.value)}
            placeholder="Ví dụ: Hà Nội hoặc Remote"
          />
        </label>

        <label className="space-y-1.5" htmlFor="job-work-time">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Hình thức làm việc
          </span>
          <select
            id="job-work-time"
            className="w-full rounded-xl border border-glass-border bg-white px-4 py-2.5 text-sm font-medium outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
            value={data.workTime || ''}
            onChange={(event) => onChange('workTime', event.target.value || null)}
          >
            <option value="">Chưa xác định</option>
            <option value="Full-time">Toàn thời gian</option>
            <option value="Part-time">Bán thời gian</option>
            <option value="Contract">Hợp đồng</option>
            <option value="Internship">Thực tập</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </label>

        <label className="space-y-1.5" htmlFor="job-yoe">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Kinh nghiệm tối thiểu
          </span>
          <div className="relative">
            <input
              id="job-yoe"
              className="w-full rounded-xl border border-glass-border bg-white px-4 py-2.5 pr-14 text-sm font-medium outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              type="number"
              min={0}
              value={data.yoe ?? ''}
              onChange={(event) => onChange(
                'yoe',
                event.target.value ? Number(event.target.value) : null,
              )}
              placeholder="Chưa nêu"
            />
            <span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-xs font-bold text-text-muted">
              năm
            </span>
          </div>
        </label>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Mức lương</p>
          <div className="flex min-h-11 items-center rounded-xl border border-dashed border-glass-border bg-slate-50 px-4 text-sm font-semibold text-on-surface">
            {salarySummary(analysis)}
          </div>
          <p className="text-[11px] leading-4 text-text-muted">
            Lương được đọc từ nhu cầu tuyển dụng; không cần nhập hai ô “từ–đến”.
          </p>
        </div>
      </div>
    </section>
  );
}
