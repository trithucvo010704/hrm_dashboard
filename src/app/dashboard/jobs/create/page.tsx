"use client";

import React, { useEffect, useState } from 'react';
import { JobInputForm } from '@/components/Jobs/JobInputForm';
import { AiJdGenerator } from '@/components/Jobs/AiJdGenerator';
import { JobLivePreview } from '@/components/Jobs/JobLivePreview';
import { JobService } from '@/lib/services/job.service';
import { FormService } from '@/lib/services/form.service';
import { JdGenerateResponse } from '@/lib/types/agent';
import { CreateJobRequest, JobRoundRequest } from '@/lib/types/job';
import { FormResponse } from '@/lib/types/form';
import { useRouter } from 'next/navigation';

export default function JobCreationWizard() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [activePanel, setActivePanel] = useState<'details' | 'ai' | 'preview'>('details');
  const [applyForms, setApplyForms] = useState<FormResponse[]>([]);
  const [passForms, setPassForms] = useState<FormResponse[]>([]);
  const [failForms, setFailForms] = useState<FormResponse[]>([]);
  const [templateLoadError, setTemplateLoadError] = useState<string | null>(null);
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
    categoryId: '',
    deadline: '',
    applyConfirmFormId: null,
    rounds: [
      { roundIndex: 0, roundName: 'Sàng lọc hồ sơ', passFormId: null, failFormId: null },
      { roundIndex: 1, roundName: 'Phỏng vấn chuyên môn', passFormId: null, failFormId: null },
      { roundIndex: 2, roundName: 'Phỏng vấn văn hóa', passFormId: null, failFormId: null },
    ],
  });

  useEffect(() => {
    Promise.all([
      FormService.getForms('APPLY_CONFIRM'),
      FormService.getForms('PASS'),
      FormService.getForms('FAIL'),
    ])
      .then(([applyTemplates, passTemplates, failTemplates]) => {
        setApplyForms(applyTemplates);
        setPassForms(passTemplates);
        setFailForms(failTemplates);
        setTemplateLoadError(null);
      })
      .catch((error) => {
        console.error(error);
        setTemplateLoadError('Không tải được thư viện email template.');
      });
  }, []);

  const handleFieldChange = (field: keyof CreateJobRequest, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateRound = (index: number, patch: Partial<JobRoundRequest>) => {
    setFormData(prev => {
      const rounds = [...(prev.rounds ?? [])];
      rounds[index] = { ...rounds[index], ...patch, roundIndex: index };
      return { ...prev, rounds, roundCount: rounds.length };
    });
  };

  const addRound = () => {
    setFormData(prev => {
      const rounds = [...(prev.rounds ?? [])];
      rounds.push({
        roundIndex: rounds.length,
        roundName: `Vòng ${rounds.length + 1}`,
        passFormId: null,
        failFormId: null,
      });
      return { ...prev, rounds, roundCount: rounds.length };
    });
  };

  const removeRound = (index: number) => {
    setFormData(prev => {
      const rounds = (prev.rounds ?? [])
        .filter((_, roundIndex) => roundIndex !== index)
        .map((round, roundIndex) => ({ ...round, roundIndex }));
      return { ...prev, rounds, roundCount: rounds.length };
    });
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
    
    setFormData(prev => {
      const currentRounds = prev.rounds ?? [];
      const nextRounds = jdResponse.suggestedRounds?.map((round, index) => ({
        roundIndex: index,
        roundName: round.roundName,
        passFormId: currentRounds[index]?.passFormId ?? null,
        failFormId: currentRounds[index]?.failFormId ?? null,
      })) || currentRounds;
      return {
      ...prev,
      title: jdResponse.title || prev.title,
      description: markdown,
      rounds: nextRounds,
      roundCount: nextRounds.length || prev.roundCount,
      };
    });
  };

  const handleSaveDraft = async () => {
    if (isSubmitting || isAiGenerating) return;

    if (!formData.description?.trim()) {
      alert('Chưa có nội dung JD. Hãy bấm "Sinh JD bằng AI" hoặc nhập mô tả thủ công trong tab Preview trước khi lưu nháp.');
      setActivePanel('preview');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Use JobService
      await JobService.createJob({
        ...formData,
        rounds: (formData.rounds ?? []).map((round, index) => ({ ...round, roundIndex: index })),
        roundCount: formData.rounds?.length || formData.roundCount,
      });
      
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
            disabled={isSubmitting || isAiGenerating}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border border-glass-border bg-white/70 text-on-surface font-semibold text-sm transition-all ${isSubmitting || isAiGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white active:scale-95'}`}
          >
            <span className={`material-symbols-outlined ${isSubmitting || isAiGenerating ? 'animate-spin' : ''}`}>
              {isSubmitting || isAiGenerating ? 'sync' : 'save'}
            </span>
            {isAiGenerating ? 'Đợi AI sinh JD...' : isSubmitting ? 'Đang lưu...' : 'Tạo Job (Lưu nháp)'}
          </button>
        </div>
      </div>

      <section className="border-b border-glass-border bg-white/75 px-4 py-4 lg:px-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-on-surface">Cấu hình publish</h3>
            <p className="mt-1 text-xs font-medium text-text-muted">
              Chọn deadline và bộ email trước khi lưu nháp để publish không bị chặn validate.
            </p>
          </div>
          {templateLoadError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {templateLoadError}
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Deadline ứng tuyển</span>
            <input
              type="datetime-local"
              value={formData.deadline ?? ''}
              onChange={(event) => handleFieldChange('deadline', event.target.value || null)}
              className="h-11 w-full rounded-xl border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Email khi ứng viên apply</span>
            <select
              value={formData.applyConfirmFormId ?? ''}
              onChange={(event) => handleFieldChange('applyConfirmFormId', event.target.value || null)}
              className="h-11 w-full rounded-xl border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Chọn mẫu xác nhận apply...</option>
              {applyForms.map((form) => (
                <option key={form.id} value={form.id}>{form.formName} ({form.templates.length} template)</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-text-muted">Vòng tuyển dụng và email kết quả</h4>
            <button
              type="button"
              onClick={addRound}
              className="rounded-lg border border-glass-border bg-white px-3 py-2 text-xs font-bold text-on-surface hover:border-primary hover:text-primary"
            >
              + Thêm vòng
            </button>
          </div>
          {(formData.rounds ?? []).map((round, index) => (
            <div key={index} className="grid gap-3 rounded-xl border border-glass-border bg-white/80 p-3 sm:grid-cols-[54px_minmax(0,1fr)_40px] 2xl:grid-cols-[54px_minmax(220px,1fr)_minmax(190px,240px)_minmax(190px,240px)_40px]">
              <div className="grid h-10 place-items-center rounded-lg bg-primary/10 text-sm font-black text-primary">
                {index + 1}
              </div>
              <input
                value={round.roundName}
                onChange={(event) => updateRound(index, { roundName: event.target.value })}
                className="h-10 rounded-lg border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Tên vòng"
              />
              <select
                value={round.passFormId ?? ''}
                onChange={(event) => updateRound(index, { passFormId: event.target.value || null })}
                className="h-10 rounded-lg border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20 sm:col-start-2 2xl:col-start-auto"
              >
                <option value="">Email PASS...</option>
                {passForms.map((form) => (
                  <option key={form.id} value={form.id}>{form.formName}</option>
                ))}
              </select>
              <select
                value={round.failFormId ?? ''}
                onChange={(event) => updateRound(index, { failFormId: event.target.value || null })}
                className="h-10 rounded-lg border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20 sm:col-start-2 2xl:col-start-auto"
              >
                <option value="">Email FAIL...</option>
                {failForms.map((form) => (
                  <option key={form.id} value={form.id}>{form.formName}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeRound(index)}
                disabled={(formData.rounds?.length ?? 0) <= 1}
                className="grid h-10 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 sm:col-start-3 sm:row-start-1 2xl:col-start-auto 2xl:row-start-auto"
                title="Xóa vòng"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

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
          onGeneratingChange={setIsAiGenerating}
          className={`${activePanel === 'ai' ? 'flex' : 'hidden'} xl:flex xl:col-span-4`}
        />
        <JobLivePreview
          data={formData}
          onChange={handleFieldChange}
          onSave={handleSaveDraft}
          isSaving={isSubmitting}
          isAiGenerating={isAiGenerating}
          className={`${activePanel === 'preview' ? 'flex' : 'hidden'} xl:flex xl:col-span-5`}
        />
      </div>
    </div>
  );
}
