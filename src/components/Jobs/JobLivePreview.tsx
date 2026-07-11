"use client";

import React, { useState } from 'react';
import { CreateJobRequest } from '@/lib/types/job';
import ReactMarkdown from 'react-markdown';
import { formatSalaryRange } from '@/lib/formatters/salary';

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

  return (
    <section className={`bg-[#f8f9fc] min-h-[460px] relative flex flex-col overflow-hidden ${className}`}>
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
      <div className="flex-1 overflow-y-auto custom-scrollbar flex justify-center items-start p-5 lg:p-8 pt-0 pb-32">
        {/* Device Frame */}
        <div 
          className={`transition-all duration-500 ease-in-out ${
            viewMode === 'mobile' 
              ? 'w-full max-w-[375px] border-[10px] sm:border-[12px] border-gray-900 rounded-[2rem] sm:rounded-[3rem] shadow-2xl overflow-hidden bg-white h-fit' 
              : 'w-full bg-white rounded-2xl shadow-xl flex flex-col'
          } ${isEditMode ? 'h-full' : ''}`}
        >
          {/* Scrollable Content inside device */}
          <div className={`${viewMode === 'mobile' ? 'p-5 sm:p-6' : 'p-6 lg:p-10'} ${isEditMode && viewMode !== 'mobile' ? 'flex flex-col h-full' : ''}`}>
            {!isEditMode && (
              <div className="mb-8">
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
                    {data?.workTime || 'Toàn thời gian'}
                  </span>
                </div>
              </div>
            )}

            <div className={`space-y-4 ${isEditMode ? '' : 'mt-8 pb-10 markdown-body'} ${isEditMode && viewMode !== 'mobile' ? 'flex-1 flex flex-col' : ''}`}>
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
              ) : data?.description ? (
                <div className="prose max-w-none text-on-surface-variant">
                  <ReactMarkdown
                    components={{
                      h2: ({ ...props }) => (
                        <h2 className="text-xl font-bold text-primary mt-8 mb-4 pb-2 border-b border-glass-border flex items-center gap-2" {...props}>
                          <span className="material-symbols-outlined text-[20px]">label_important</span>
                          {props.children}
                        </h2>
                      ),
                      ul: ({ ...props }) => (
                        <ul className="list-disc pl-5 space-y-2.5 mb-6 text-on-surface-variant leading-relaxed" {...props} />
                      ),
                      li: ({ ...props }) => (
                        <li className="pl-1 marker:text-primary/70" {...props} />
                      ),
                      p: ({ ...props }) => (
                        <p className="mb-4 leading-relaxed text-on-surface-variant" {...props} />
                      ),
                      strong: ({ ...props }) => (
                        <strong className="font-semibold text-on-surface" {...props} />
                      )
                    }}
                  >
                    {data.description}
                  </ReactMarkdown>
                </div>
              ) : (
                <>
                  <h4 className="font-bold text-lg text-on-surface border-b border-glass-border pb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">info</span>
                    Về vị trí này
                  </h4>
                  <p className="text-base text-on-surface-variant leading-relaxed">
                    Nội dung mô tả công việc sẽ xuất hiện ở đây sau khi bạn điền thông tin hoặc dùng AI để sinh.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-white via-white/95 to-transparent flex justify-center pb-4 sm:pb-8 pointer-events-none">
        <button 
          onClick={onSave}
          disabled={isSaving || isAiGenerating}
          className={`w-full max-w-sm bg-primary text-white font-bold py-4 rounded-xl shadow-[0_8px_30px_rgb(249,115,22,0.3)] hover:shadow-[0_8px_30px_rgb(249,115,22,0.5)] transition-all flex items-center justify-center gap-2 pointer-events-auto ${isSaving || isAiGenerating ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-1 active:translate-y-0'}`}
        >
          <span className={`material-symbols-outlined ${isSaving || isAiGenerating ? 'animate-spin' : ''}`}>
            {isSaving || isAiGenerating ? 'sync' : 'check_circle'}
          </span>
          {isAiGenerating ? 'Đợi AI sinh JD...' : isSaving ? 'Đang tạo...' : 'Tạo Job (Lưu nháp)'}
        </button>
      </div>
    </section>
  );
}
