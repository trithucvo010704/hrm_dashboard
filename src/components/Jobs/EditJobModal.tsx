import React, { useEffect, useState } from 'react';
import { JobService } from '@/lib/services/job.service';
import { JobResponse, UpdateJobRequest } from '@/lib/types/job';
import { FormService } from '@/lib/services/form.service';
import { FormResponse } from '@/lib/types/form';
import { CategoryService } from '@/lib/services/category.service';
import { CategoryResponse } from '@/lib/types/job';

interface EditJobModalProps {
  job: JobResponse;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditJobModal({ job, onClose, onSuccess }: EditJobModalProps) {
  const [formData, setFormData] = useState({
    title: job.title || '',
    location: job.location || '',
    salaryFrom: job.salaryFrom || '',
    salaryTo: job.salaryTo || '',
    workTime: job.workTime || '',
    yoe: job.yoe || '',
    unit: job.unit || 'VND',
    description: job.description || '',
    categoryId: job.categoryId || '',
    deadline: job.deadline ? job.deadline.split('T')[0] : '', // Format YYYY-MM-DD
    applyConfirmFormId: job.applyConfirmFormId || '',
  });
  const [applyForms, setApplyForms] = useState<FormResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      FormService.getForms('APPLY_CONFIRM'),
      CategoryService.getCategories(),
    ])
      .then(([forms, loadedCategories]) => {
        setApplyForms(forms);
        setCategories(loadedCategories);
      })
      .catch((error) => console.error('Failed to load edit job dependencies', error));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const submittedForm = new FormData(e.currentTarget as HTMLFormElement);
      const submittedDeadline = String(submittedForm.get('deadline') || formData.deadline || '');
      const updateData: UpdateJobRequest = {
        ...formData,
        salaryFrom: formData.salaryFrom ? Number(formData.salaryFrom) : null,
        salaryTo: formData.salaryTo ? Number(formData.salaryTo) : null,
        yoe: formData.yoe ? Number(formData.yoe) : null,
        deadline: submittedDeadline ? `${submittedDeadline}T23:59:59` : null,
      };
      await JobService.updateJob(job.id, updateData);
      onSuccess();
    } catch (error) {
      console.error('Failed to update job', error);
      alert('Cập nhật thất bại. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface-container-low w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-[scale-in_0.3s_ease-out]">
        <div className="flex items-center justify-between p-6 border-b border-glass-border">
          <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">edit_document</span>
            Chỉnh sửa tin tuyển dụng
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 text-text-muted transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form id="edit-job-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Tiêu đề Job <span className="text-error">*</span></label>
              <input
                required
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Địa điểm làm việc</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Hình thức (Work Time)</label>
              <input
                type="text"
                name="workTime"
                value={formData.workTime}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="VD: Toàn thời gian, Remote..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Ngành nghề tuyển dụng <span className="text-error">*</span></label>
              <select
                required
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="">Chọn ngành nghề...</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.scope === 'COMPANY' ? '[Công ty] ' : ''}{category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Mức lương (Từ - Đến)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  name="salaryFrom"
                  value={formData.salaryFrom}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  placeholder="Từ..."
                />
                <span className="text-text-muted">-</span>
                <input
                  type="number"
                  name="salaryTo"
                  value={formData.salaryTo}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  placeholder="Đến..."
                />
                <select 
                  name="unit" 
                  value={formData.unit} 
                  onChange={handleChange}
                  className="px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary outline-none"
                >
                  <option value="VND">VNĐ</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Kinh nghiệm (Năm) & Hạn chót</label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  name="yoe"
                  value={formData.yoe}
                  onChange={handleChange}
                  className="w-1/2 px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary outline-none transition-all"
                  placeholder="YoE"
                />
                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  className="w-1/2 px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Email xác nhận khi ứng viên apply</label>
              <select
                name="applyConfirmFormId"
                value={formData.applyConfirmFormId}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
              >
                <option value="">Chọn mẫu email xác nhận ứng tuyển...</option>
                {applyForms.map((form) => (
                  <option key={form.id} value={form.id}>{form.formName} ({form.templates.length} template)</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Nội dung Job Description (Markdown)</span>
                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">Supports Markdown</span>
              </label>
              <textarea
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={15}
                className="w-full px-4 py-3 rounded-xl border border-glass-border bg-white/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-mono text-sm leading-relaxed resize-y"
              />
            </div>
          </div>
        </form>

        <div className="p-6 border-t border-glass-border bg-white/40 flex items-center justify-end gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-text-muted hover:bg-black/5 font-semibold transition-colors"
          >
            Hủy
          </button>
          <button 
            type="submit"
            form="edit-job-form"
            disabled={isSaving}
            className={`flex items-center gap-2 px-8 py-2.5 rounded-xl bg-primary text-white font-bold shadow-lg transition-all ${isSaving ? 'opacity-70' : 'hover:scale-105 active:scale-95 hover:shadow-primary/30'}`}
          >
            {isSaving && <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>}
            {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>
    </div>
  );
}
