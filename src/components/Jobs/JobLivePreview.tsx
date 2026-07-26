"use client";

import React, { useState } from 'react';
import { CreateJobRequest } from '@/lib/types/job';
import { formatSalaryRange } from '@/lib/formatters/salary';
import { JobDescriptionView } from '@/components/Jobs/JobDescriptionView';

interface JobLivePreviewProps {
  data: CreateJobRequest;
  onChange: (field: keyof CreateJobRequest, value: unknown) => void;
  onSave: () => void;
  isSaving: boolean;
  isAiGenerating?: boolean;
  className?: string;
}

export function JobLivePreview({ data, onChange, onSave, isSaving, isAiGenerating = false, className = "" }: JobLivePreviewProps) {
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isEditMode, setIsEditMode] = useState(false);
  const draftMissingCount = [
    !data.title?.trim(),
    !data.categoryId,
    !data.description?.trim(),
    !Number.isFinite(Number(data.vacancyCount)) || Number(data.vacancyCount) < 1,
  ].filter(Boolean).length;

  return (
    <section className={`flex min-h-[460px] flex-col overflow-hidden bg-[#f8f9fc] ${className}`}>
      {/* Top action bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-5 lg:p-8 pb-4 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-bold text-sm text-text-muted tracking-widest uppercase">Bản thảo trực tiếp</h3>
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isEditMode ? 'bg-primary text-white' : 'bg-white border border-glass-border text-text-muted hover:text-primary hover:border-primary/50'}`}
          >
            <span className="material-symbols-outlined text-[16px]">{isEditMode ? 'visibility' : 'edit'}</span>
            {isEditMode ? 'Xem trước' : 'Sửa thủ công'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Xem trước giao diện desktop"
            title="Desktop"
            onClick={() => setViewMode('desktop')}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${viewMode === 'desktop' ? 'border-2 border-primary text-primary bg-white shadow-sm' : 'text-text-muted hover:bg-white hover:shadow-sm'}`}
          >
            <span className="material-symbols-outlined">desktop_windows</span>
          </button>
          <button 
            type="button"
            aria-label="Xem trước giao diện mobile"
            title="Mobile"
            onClick={() => setViewMode('mobile')}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${viewMode === 'mobile' ? 'border-2 border-primary text-primary bg-white shadow-sm' : 'text-text-muted hover:bg-white hover:shadow-sm'}`}
          >
            <span className="material-symbols-outlined">smartphone</span>
          </button>
        </div>
      </div>

      {/* Preview Container (Scrollable) */}
      <div className="custom-scrollbar flex flex-1 items-start justify-center overflow-y-auto p-5 pb-8 pt-0 lg:p-8 lg:pt-0">
        {/* Device Frame */}
        <div 
          className={`transition-all duration-500 ease-in-out ${
            viewMode === 'mobile' 
              ? 'w-full max-w-[375px] border-[10px] sm:border-[12px] border-gray-900 rounded-[2rem] sm:rounded-[3rem] shadow-2xl overflow-hidden bg-white h-fit' 
              : 'w-full bg-white rounded-2xl shadow-xl flex flex-col'
          } ${isEditMode ? 'h-full' : ''}`}
        >
          {/* Scrollable Content inside device */}
          <div className={`${viewMode === 'mobile' ? 'p-5 sm:p-6' : 'p-6 lg:p-10'} ${isEditMode && viewMode !== 'mobile' ? 'flex h-full flex-col' : ''}`}>
            {!isEditMode && (
              <div className="border-b border-slate-100 pb-7">
                <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary/10 px-3 py-1 rounded-full">Cơ hội việc làm</span>
                <h2 className={`font-extrabold mt-4 text-on-surface tracking-tight break-words ${viewMode === 'mobile' ? 'text-2xl' : 'text-3xl lg:text-4xl'}`}>{data?.title || 'Chức danh công việc'}</h2>
                <div className={`flex flex-wrap items-center mt-5 text-on-surface-variant text-sm font-medium ${viewMode === 'mobile' ? 'gap-2' : 'gap-4'}`}>
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-glass-border shadow-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary">location_on</span> 
                    {data?.location || 'Chưa có địa điểm'}
                  </span>
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-glass-border shadow-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary">payments</span> 
                    {formatSalaryRange(data?.salaryFrom, data?.salaryTo, data?.unit)}
                  </span>
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-glass-border shadow-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary">schedule</span> 
                    {data?.workTime || 'Chưa xác định'}
                  </span>
                  <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-glass-border shadow-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary">groups</span>
                    Tuyển {data?.vacancyCount || 1} vị trí
                  </span>
                </div>
              </div>
            )}

            <div className={`${isEditMode ? '' : 'mt-6 pb-4'} ${isEditMode && viewMode !== 'mobile' ? 'flex flex-1 flex-col' : ''}`}>
              {isEditMode ? (
                <div className="flex flex-col h-full">
                  <label className="text-xs font-bold text-text-muted uppercase mb-2">Trình soạn thảo Markdown</label>
                  <textarea
                    className="w-full flex-1 min-h-[400px] p-4 bg-gray-50 border border-glass-border rounded-xl font-mono text-sm resize-none focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 custom-scrollbar"
                    value={data.description}
                    onChange={(e) => onChange('description', e.target.value)}
                    placeholder="Nhập nội dung JD bằng Markdown..."
                  />
                </div>
              ) : (
                <JobDescriptionView
                  description={data.description}
                  compact={viewMode === 'mobile'}
                  emptyMessage="Bản nháp JD chưa có nội dung."
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white/95 p-4 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-2">
          <p className={`text-center text-xs font-semibold ${draftMissingCount ? 'text-amber-700' : 'text-emerald-700'}`}>
            {draftMissingCount
              ? `Còn ${draftMissingCount} thông tin bắt buộc để lưu bản nháp.`
              : 'Đã đủ thông tin để lưu bản nháp. Bạn vẫn có thể bổ sung trước khi publish.'}
          </p>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving || isAiGenerating}
            className={`flex min-h-12 w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-white shadow-lg transition-all ${isSaving || isAiGenerating ? 'cursor-not-allowed opacity-70' : 'hover:bg-orange-700 active:scale-[0.98]'}`}
          >
            <span className={`material-symbols-outlined ${isSaving || isAiGenerating ? 'animate-spin' : ''}`}>
              {isSaving || isAiGenerating ? 'sync' : 'check_circle'}
            </span>
            {isAiGenerating ? 'Đợi AI sinh JD...' : isSaving ? 'Đang tạo...' : 'Tạo Job (Lưu nháp)'}
          </button>
        </div>
      </div>
    </section>
  );
}
