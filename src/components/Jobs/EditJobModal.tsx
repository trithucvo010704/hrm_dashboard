import React, { useEffect, useState } from 'react';
import { JobService } from '@/lib/services/job.service';
import { CategoryResponse, JobResponse, UpdateJobRequest } from '@/lib/types/job';
import { FormService } from '@/lib/services/form.service';
import { FormResponse } from '@/lib/types/form';
import { CategoryService } from '@/lib/services/category.service';
import { JobDescriptionView } from '@/components/Jobs/JobDescriptionView';
import { formatSalaryRange } from '@/lib/formatters/salary';

interface EditJobModalProps {
  job: JobResponse;
  onClose: () => void;
  onSuccess: () => void;
}

interface EditJobFormState {
  title: string;
  location: string;
  salaryFrom: string;
  salaryTo: string;
  workTime: string;
  yoe: string;
  vacancyCount: string;
  unit: string;
  description: string;
  categoryId: string;
  deadline: string;
  applyConfirmFormId: string;
}

function buildInitialState(job: JobResponse): EditJobFormState {
  return {
    title: job.title || '',
    location: job.location || '',
    salaryFrom: job.salaryFrom ? String(job.salaryFrom) : '',
    salaryTo: job.salaryTo ? String(job.salaryTo) : '',
    workTime: job.workTime || '',
    yoe: job.yoe ? String(job.yoe) : '',
    vacancyCount: String(job.vacancyCount || 1),
    unit: job.unit || 'VND',
    description: job.description || '',
    categoryId: job.categoryId || '',
    deadline: job.deadline ? job.deadline.split('T')[0] : '',
    applyConfirmFormId: job.applyConfirmFormId || '',
  };
}

function SummaryChip({
  icon,
  label,
  missing = false,
}: {
  icon: string;
  label: string;
  missing?: boolean;
}) {
  return (
    <span
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-bold ${
        missing
          ? 'border-dashed border-slate-300 bg-white text-slate-500'
          : 'border-blue-100 bg-blue-50 text-blue-800'
      }`}
    >
      <span className="material-symbols-outlined text-base">{icon}</span>
      {label}
    </span>
  );
}

export function EditJobModal({ job, onClose, onSuccess }: EditJobModalProps) {
  const [formData, setFormData] = useState<EditJobFormState>(() => buildInitialState(job));
  const [applyForms, setApplyForms] = useState<FormResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showWorkingDetails, setShowWorkingDetails] = useState(false);
  const [showPublishConfig, setShowPublishConfig] = useState(false);
  const [descriptionMode, setDescriptionMode] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    Promise.all([
      FormService.getForms('APPLY_CONFIRM'),
      CategoryService.getCategories(),
    ])
      .then(([forms, loadedCategories]) => {
        setApplyForms(forms);
        setCategories(loadedCategories);
      })
      .catch((error) => {
        console.error('Failed to load edit job dependencies', error);
        setSaveError('Không tải được danh mục hoặc mẫu email. Hãy đóng màn hình và thử lại.');
      });
  }, []);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setSaveError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const vacancyCount = Number(formData.vacancyCount);
    const missingFields = [
      !formData.title.trim() ? 'tiêu đề Job' : '',
      !formData.categoryId ? 'ngành nghề tuyển dụng' : '',
      !Number.isInteger(vacancyCount) || vacancyCount < 1 ? 'số lượng tuyển hợp lệ' : '',
      !formData.description.trim() ? 'nội dung JD' : '',
    ].filter(Boolean);

    if (missingFields.length) {
      setSaveError(`Cần bổ sung ${missingFields.join(', ')} trước khi lưu.`);
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    try {
      const updateData: UpdateJobRequest = {
        title: formData.title.trim(),
        categoryId: formData.categoryId,
        vacancyCount,
        description: formData.description.trim(),
        location: formData.location.trim(),
        workTime: formData.workTime,
        salaryFrom: formData.salaryFrom ? Number(formData.salaryFrom) : null,
        salaryTo: formData.salaryTo ? Number(formData.salaryTo) : null,
        yoe: formData.yoe ? Number(formData.yoe) : null,
        unit: formData.unit,
        deadline: formData.deadline ? `${formData.deadline}T23:59:59` : null,
        applyConfirmFormId: formData.applyConfirmFormId || null,
      };
      await JobService.updateJob(job.id, updateData);
      onSuccess();
    } catch (error) {
      console.error('Failed to update job', error);
      setSaveError(
        error instanceof Error
          ? error.message
          : 'Cập nhật thất bại. Dữ liệu vừa nhập vẫn được giữ để bạn thử lại.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const salaryLabel = formatSalaryRange(
    formData.salaryFrom ? Number(formData.salaryFrom) : null,
    formData.salaryTo ? Number(formData.salaryTo) : null,
    formData.unit,
  );
  const selectedApplyForm = applyForms.find((form) => form.id === formData.applyConfirmFormId);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-job-title"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-[scale-in_0.2s_ease-out]"
      >
        <header className="flex shrink-0 items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-7">
          <div>
            <h2 id="edit-job-title" className="flex items-center gap-2 text-xl font-black text-on-surface">
              <span className="material-symbols-outlined text-primary">edit_document</span>
              Chỉnh sửa bản nháp
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Chỉ tiêu đề, ngành nghề, số lượng tuyển và nội dung JD là bắt buộc khi lưu nháp.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng màn hình chỉnh sửa"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-text-muted transition-colors hover:bg-slate-100"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <form
          id="edit-job-form"
          noValidate
          onSubmit={handleSubmit}
          className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-slate-50/70 p-4 sm:p-6"
        >
          {saveError && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
            >
              <span className="material-symbols-outlined text-xl">error</span>
              {saveError}
            </div>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h3 className="text-base font-black text-slate-900">Thông tin bắt buộc</h3>
              <p className="mt-1 text-xs text-slate-500">
                Các trường này xác định bản nháp và luôn phải có dữ liệu thật.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <label htmlFor="edit-job-title-input" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Tiêu đề Job <span className="text-error">*</span>
                </label>
                <input
                  id="edit-job-title-input"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-job-category" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Ngành nghề tuyển dụng <span className="text-error">*</span>
                </label>
                <select
                  id="edit-job-category"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Chọn ngành nghề...</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.scope === 'COMPANY' ? '[Công ty] ' : ''}
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-job-vacancy" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Số lượng tuyển <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <input
                    id="edit-job-vacancy"
                    type="number"
                    min={1}
                    max={999}
                    step={1}
                    name="vacancyCount"
                    value={formData.vacancyCount}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-14 font-semibold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    vị trí
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              aria-expanded={showWorkingDetails}
              onClick={() => setShowWorkingDetails((current) => !current)}
              className="flex w-full items-start justify-between gap-4 p-5 text-left hover:bg-slate-50"
            >
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900">Điều kiện làm việc</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SummaryChip icon="location_on" label={formData.location || 'Chưa có địa điểm'} missing={!formData.location} />
                  <SummaryChip icon="schedule" label={formData.workTime || 'Chưa có hình thức'} missing={!formData.workTime} />
                  <SummaryChip icon="payments" label={salaryLabel} missing={!formData.salaryFrom && !formData.salaryTo} />
                  <SummaryChip icon="school" label={formData.yoe ? `${formData.yoe} năm` : 'Chưa có kinh nghiệm'} missing={!formData.yoe} />
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-primary">
                {showWorkingDetails ? 'Thu gọn' : 'Bổ sung'}
                <span className="material-symbols-outlined">
                  {showWorkingDetails ? 'expand_less' : 'expand_more'}
                </span>
              </span>
            </button>

            {showWorkingDetails && (
              <div className="grid grid-cols-1 gap-5 border-t border-slate-100 p-5 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="edit-job-location" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Địa điểm làm việc
                  </label>
                  <input
                    id="edit-job-location"
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Ví dụ: TP.HCM hoặc Remote"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="edit-job-work-time" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Hình thức làm việc
                  </label>
                  <select
                    id="edit-job-work-time"
                    name="workTime"
                    value={formData.workTime}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Chưa xác định</option>
                    <option value="Full-time">Toàn thời gian</option>
                    <option value="Part-time">Bán thời gian</option>
                    <option value="Contract">Hợp đồng</option>
                    <option value="Internship">Thực tập</option>
                    {formData.workTime &&
                      !['Full-time', 'Part-time', 'Contract', 'Internship'].includes(formData.workTime) && (
                        <option value={formData.workTime}>{formData.workTime}</option>
                      )}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Mức lương
                  </label>
                  <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
                    <input
                      aria-label="Mức lương từ"
                      type="number"
                      name="salaryFrom"
                      value={formData.salaryFrom}
                      onChange={handleChange}
                      placeholder="Từ"
                      className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-primary"
                    />
                    <span className="text-slate-400">–</span>
                    <input
                      aria-label="Mức lương đến"
                      type="number"
                      name="salaryTo"
                      value={formData.salaryTo}
                      onChange={handleChange}
                      placeholder="Đến"
                      className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-primary"
                    />
                    <select
                      aria-label="Đơn vị tiền lương"
                      name="unit"
                      value={formData.unit}
                      onChange={handleChange}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-3 font-bold outline-none focus:border-primary"
                    >
                      <option value="VND">VNĐ</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="edit-job-yoe" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Kinh nghiệm tối thiểu
                  </label>
                  <div className="relative">
                    <input
                      id="edit-job-yoe"
                      type="number"
                      min={0}
                      name="yoe"
                      value={formData.yoe}
                      onChange={handleChange}
                      placeholder="Chưa xác định"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 outline-none focus:border-primary"
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                      năm
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              aria-expanded={showPublishConfig}
              onClick={() => setShowPublishConfig((current) => !current)}
              className="flex w-full items-start justify-between gap-4 p-5 text-left hover:bg-slate-50"
            >
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900">Email và điều kiện publish</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SummaryChip
                    icon="event"
                    label={formData.deadline || 'Chưa có hạn nhận hồ sơ'}
                    missing={!formData.deadline}
                  />
                  <SummaryChip
                    icon="mail"
                    label={selectedApplyForm?.formName || 'Chưa có email xác nhận'}
                    missing={!formData.applyConfirmFormId}
                  />
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-primary">
                {showPublishConfig ? 'Thu gọn' : 'Cấu hình'}
                <span className="material-symbols-outlined">
                  {showPublishConfig ? 'expand_less' : 'expand_more'}
                </span>
              </span>
            </button>

            {showPublishConfig && (
              <div className="grid grid-cols-1 gap-5 border-t border-slate-100 p-5 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="edit-job-deadline" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Hạn nhận hồ sơ
                  </label>
                  <input
                    id="edit-job-deadline"
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="edit-job-apply-form" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Email xác nhận khi ứng viên apply
                  </label>
                  <select
                    id="edit-job-apply-form"
                    name="applyConfirmFormId"
                    value={formData.applyConfirmFormId}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Chưa chọn mẫu email</option>
                    {applyForms.map((form) => (
                      <option key={form.id} value={form.id}>
                        {form.formName} ({form.templates.length} template)
                      </option>
                    ))}
                  </select>
                </div>

                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-5 text-amber-800 md:col-span-2">
                  Hai thông tin này không cản lưu nháp, nhưng hệ thống sẽ yêu cầu bổ sung trước khi publish.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Nội dung Job Description <span className="text-error">*</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Nội dung được lưu bằng Markdown và hiển thị giống màn chi tiết Job.
                </p>
              </div>
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setDescriptionMode('edit')}
                  className={`min-h-9 rounded-lg px-4 text-xs font-bold ${
                    descriptionMode === 'edit' ? 'bg-white text-primary shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Soạn nội dung
                </button>
                <button
                  type="button"
                  onClick={() => setDescriptionMode('preview')}
                  className={`min-h-9 rounded-lg px-4 text-xs font-bold ${
                    descriptionMode === 'preview' ? 'bg-white text-primary shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Xem trước
                </button>
              </div>
            </div>

            {descriptionMode === 'edit' ? (
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={12}
                className="mt-4 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Nhập nội dung JD bằng Markdown..."
              />
            ) : (
              <div className="mt-4 rounded-xl border border-slate-200 px-4 py-5">
                <JobDescriptionView description={formData.description} compact />
              </div>
            )}
          </section>
        </form>

        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-xs font-medium text-slate-500">
            Dữ liệu chưa xác định được giữ trống, hệ thống không tự tạo thông tin giả.
          </p>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl px-5 font-semibold text-text-muted transition hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="edit-job-form"
              disabled={isSaving}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-primary px-7 font-bold text-white shadow-lg transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving && <span className="material-symbols-outlined animate-spin text-lg">sync</span>}
              {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
