import React, { useState, useEffect } from 'react';

import { CategoryService } from '@/lib/services/category.service';
import { CreateJobRequest, CategoryResponse } from '@/lib/types/job';

interface JobInputFormProps {
  data: CreateJobRequest;
  onChange: (field: keyof CreateJobRequest, value: unknown) => void;
  className?: string;
}

export function JobInputForm({ data, onChange, className = "" }: JobInputFormProps) {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);

  useEffect(() => {
    CategoryService.getCategories()
      .then(res => setCategories(res || []))
      .catch(err => console.error("Failed to load categories:", err));
  }, []);
  return (
    <section className={`border-r border-glass-border p-5 lg:p-6 overflow-y-auto bg-white/50 backdrop-blur-sm custom-scrollbar min-h-0 ${className}`}>
      <div className="mb-6">
        <h2 className="font-bold text-xl text-on-surface tracking-tight">Chi tiết vị trí</h2>
        <p className="text-xs font-medium text-text-muted mt-1">Xác định các thông số cốt lõi</p>
      </div>

      <div className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Chức danh công việc</label>
          <input 
            className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
            type="text" 
            value={data.title}
            onChange={(e) => onChange('title', e.target.value)}
            placeholder="Ví dụ: Senior AI Engineer"
          />
        </div>

        <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Địa điểm</label>
          <input 
            className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
            type="text" 
            value={data.location || ''}
            onChange={(e) => onChange('location', e.target.value)}
            placeholder="TP. Hồ Chí Minh (Hybrid)" 
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Lương từ (triệu VNĐ/tháng)</label>
            <input 
              className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
              type="number" 
              value={data.salaryFrom || ''}
              onChange={(e) => onChange('salaryFrom', e.target.value ? Number(e.target.value) : null)}
              placeholder="35" 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Lương đến (triệu VNĐ/tháng)</label>
            <input 
              className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
              type="number" 
              value={data.salaryTo || ''}
              onChange={(e) => onChange('salaryTo', e.target.value ? Number(e.target.value) : null)}
              placeholder="55" 
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Phòng ban</label>
          <select 
            className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            value={data.categoryId || ''}
            onChange={(e) => onChange('categoryId', e.target.value)}
          >
            <option value="">-- Chọn phòng ban --</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Kinh nghiệm</label>
            <input 
              className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
              type="number" 
              value={data.yoe || ''}
              onChange={(e) => onChange('yoe', Number(e.target.value))}
              placeholder="5" 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Thời gian</label>
            <select 
              className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              value={data.workTime || 'Full-time'}
              onChange={(e) => onChange('workTime', e.target.value)}
            >
              <option value="Full-time">Toàn thời gian</option>
              <option value="Part-time">Bán thời gian</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Danh mục (Tags)</label>
          <input 
            className="w-full bg-white/60 border border-glass-border rounded-xl px-4 py-2.5 text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
            type="text" 
            defaultValue="Trí tuệ nhân tạo" 
          />
        </div>

        <div className="space-y-1.5 pt-2">
          <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Từ khóa Yêu cầu</label>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="bg-[#006398]/10 text-[#006398] px-3 py-1 rounded-lg text-xs font-bold border border-[#006398]/20">PyTorch</span>
            <span className="bg-[#006398]/10 text-[#006398] px-3 py-1 rounded-lg text-xs font-bold border border-[#006398]/20">LLMs</span>
            <button className="text-text-muted border border-dashed border-glass-border bg-white/40 px-3 py-1 rounded-lg text-xs font-bold hover:border-primary hover:text-primary transition-colors">
              + Thêm
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
