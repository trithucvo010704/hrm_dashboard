"use client";

import React, { useState } from 'react';
import { JobInputForm } from '@/components/Jobs/JobInputForm';
import { AiJdGenerator } from '@/components/Jobs/AiJdGenerator';
import { JobLivePreview } from '@/components/Jobs/JobLivePreview';
import { JobService } from '@/lib/services/job.service';
import { JdGenerateResponse } from '@/lib/types/agent';
import { CreateJobRequest } from '@/lib/types/job';
import { useRouter } from 'next/navigation';

export default function JobCreationWizard() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activePanel, setActivePanel] = useState<'details' | 'ai' | 'preview'>('details');
  const [formData, setFormData] = useState<CreateJobRequest>({
    title: 'Senior AI Engineer',
    description: '',
    location: 'TP. Hồ Chí Minh (Hybrid)',
    salaryFrom: 35,
    salaryTo: 55,
    workTime: 'Full-time',
    yoe: 5,
    unit: 'VND',
    roundCount: 3,
    categoryId: ''
  });

  const handleFieldChange = (field: keyof CreateJobRequest, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAiSuccess = (jdResponse: JdGenerateResponse) => {
    const cleanItem = (item: string) =>
      String(item ?? '')
        .replace(/^\s*#{1,6}\s*/, '')
        .replace(/^\s*([-•]\s+|\*\s+)+/, '')
        .replace(/^\s*\d+[.)]\s*/, '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .trim();
    const list = (items?: string[] | null) => Array.isArray(items) ? items : [];
    const responsibilities = list(jdResponse.responsibilities);
    const requirements = list(jdResponse.requirements);
    const benefits = list(jdResponse.benefits);
    const skills = list(jdResponse.skills);
    const hook = jdResponse.hook || '';
    const summary = jdResponse.summary || '';
    // Generate markdown from the AI response
    const markdown = [
      hook ? `> ${hook}` : '',
      `## Mô tả công việc\n${summary}`,
      responsibilities.length ? `## Trách nhiệm\n${responsibilities.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
      requirements.length ? `## Yêu cầu\n${requirements.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
      benefits.length ? `## Quyền lợi\n${benefits.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
      skills.length ? `## Kỹ năng\n${skills.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
    ].filter(Boolean).join('\n\n');
    
    setFormData(prev => ({
      ...prev,
      title: jdResponse.title || prev.title,
      description: markdown,
      rounds: jdResponse.suggestedRounds?.map(r => ({ roundIndex: r.roundIndex, roundName: r.roundName })) || prev.rounds,
    }));
  };

  const handleSaveDraft = async () => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      
      // Use JobService
      await JobService.createJob(formData);
      
      alert('Tạo Job thành công!');
      router.push('/dashboard/jobs');
    } catch (error: unknown) {
      console.error(error);
      alert('Có lỗi xảy ra: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] xl:h-[calc(100vh-120px)] w-full bg-white/40 backdrop-blur-md border border-glass-border rounded-2xl overflow-hidden shadow-xl flex flex-col">
      {/* Local Page Header */}
      <div className="border-b border-glass-border bg-white/60 px-4 lg:px-6 py-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <nav className="flex items-center gap-2 text-text-muted text-xs font-medium">
            <span>Jobs</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-primary font-bold">Create</span>
          </nav>
          <h2 className="font-bold text-lg text-on-surface lg:ml-4 lg:border-l lg:border-glass-border lg:pl-4">Tạo vị trí mới với AI</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex xl:hidden rounded-xl border border-glass-border bg-white/80 p-1 shadow-sm">
            {[
              { id: 'details', label: 'Chi tiết' },
              { id: 'ai', label: 'AI JD' },
              { id: 'preview', label: 'Preview' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePanel(item.id as typeof activePanel)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                  activePanel === item.id ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:bg-primary/5 hover:text-primary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button 
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border border-glass-border bg-white/70 text-on-surface font-semibold text-sm transition-all ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white active:scale-95'}`}
          >
            <span className={`material-symbols-outlined ${isSubmitting ? 'animate-spin' : ''}`}>
              {isSubmitting ? 'sync' : 'save'}
            </span>
            {isSubmitting ? 'Đang lưu...' : 'Tạo Job (Lưu nháp)'}
          </button>
        </div>
      </div>

      {/* 3-Column Layout */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 overflow-hidden min-h-0">
        <JobInputForm
          data={formData}
          onChange={handleFieldChange}
          className={`${activePanel === 'details' ? 'block' : 'hidden'} xl:block xl:col-span-3`}
        />
        <AiJdGenerator
          currentData={formData}
          onAiSuccess={handleAiSuccess}
          className={`${activePanel === 'ai' ? 'flex' : 'hidden'} xl:flex xl:col-span-4`}
        />
        <JobLivePreview
          data={formData}
          onChange={handleFieldChange}
          onSave={handleSaveDraft}
          isSaving={isSubmitting}
          className={`${activePanel === 'preview' ? 'flex' : 'hidden'} xl:flex xl:col-span-5`}
        />
      </div>
    </div>
  );
}
