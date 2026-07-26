"use client";

import React, { useEffect, useState } from 'react';
import { JobInputForm } from '@/components/Jobs/JobInputForm';
import { AiJdGenerator } from '@/components/Jobs/AiJdGenerator';
import { JobLivePreview } from '@/components/Jobs/JobLivePreview';
import { JobService } from '@/lib/services/job.service';
import { CategoryService } from '@/lib/services/category.service';
import { FormService } from '@/lib/services/form.service';
import { JdBriefAnalysisResponse, JdGenerateResponse } from '@/lib/types/agent';
import { CategoryResponse, CreateJobRequest, JobRoundRequest } from '@/lib/types/job';
import { FormResponse } from '@/lib/types/form';
import { useRouter } from 'next/navigation';

export default function JobCreationWizard() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [activePanel, setActivePanel] = useState<'brief' | 'preview'>('brief');
  const [applyForms, setApplyForms] = useState<FormResponse[]>([]);
  const [passForms, setPassForms] = useState<FormResponse[]>([]);
  const [failForms, setFailForms] = useState<FormResponse[]>([]);
  const [templateLoadError, setTemplateLoadError] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [briefAnalysis, setBriefAnalysis] = useState<JdBriefAnalysisResponse | null>(null);
  const [showFieldValidation, setShowFieldValidation] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState<CreateJobRequest>({
    title: '',
    description: '',
    location: '',
    salaryFrom: null,
    salaryTo: null,
    workTime: '',
    yoe: null,
    vacancyCount: 1,
    unit: 'VND',
    roundCount: 1,
    categoryId: '',
    deadline: '',
    applyConfirmFormId: null,
    rounds: [
      { roundIndex: 0, roundName: 'Sàng lọc hồ sơ', passFormId: null, failFormId: null },
    ],
  });

  useEffect(() => {
    CategoryService.getCategories()
      .then((loadedCategories) => {
        setCategories(loadedCategories);
        setCategoryError(null);
      })
      .catch((error) => {
        console.error(error);
        setCategoryError('Không tải được ngành nghề tuyển dụng.');
      })
      .finally(() => setLoadingCategories(false));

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
    const summary = jdResponse.summary || '';
    // The surrounding preview/detail/Portal already labels this block "Mô tả công việc".
    // Store the summary as plain opening text so the heading is not rendered twice.
    const markdown = [
      summary,
      responsibilities.length ? `## Trách nhiệm\n${responsibilities.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
      requirements.length ? `## Yêu cầu\n${requirements.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
      benefits.length ? `## Quyền lợi\n${benefits.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
      skills.length ? `## Kỹ năng\n${skills.map(r => '- ' + cleanItem(r)).join('\n')}` : '',
    ].filter(Boolean).join('\n\n');
    
    setFormData(prev => {
      const currentRounds = prev.rounds ?? [];
      const hasConfiguredTemplates = currentRounds.some(
        (round) => Boolean(round.passFormId || round.failFormId),
      );
      const nextRounds = !hasConfiguredTemplates && jdResponse.suggestedRounds?.length
        ? jdResponse.suggestedRounds.map((round, index) => ({
            roundIndex: index,
            roundName: round.roundName,
            passFormId: null,
            failFormId: null,
          }))
        : currentRounds;
      return {
      ...prev,
      title: prev.title || jdResponse.title,
      description: markdown,
      rounds: nextRounds,
      roundCount: nextRounds.length || prev.roundCount,
      };
    });
    setActivePanel('preview');
  };

  const handleBriefAnalyzed = (analysis: JdBriefAnalysisResponse) => {
    setShowFieldValidation(true);
    setBriefAnalysis(analysis);
    setFormData((previous) => ({
      ...previous,
      title: analysis.title,
      location: analysis.location ?? previous.location ?? '',
      salaryFrom: analysis.salaryType === 'RANGE' ? analysis.salaryFrom ?? null : null,
      salaryTo: analysis.salaryType === 'RANGE' ? analysis.salaryTo ?? null : null,
      workTime: analysis.jobType ?? previous.workTime ?? '',
      yoe: analysis.yearsOfExperience ?? previous.yoe ?? null,
      vacancyCount: analysis.vacancyCount ?? previous.vacancyCount ?? 1,
      unit: analysis.salaryUnit || 'VND',
      categoryId: analysis.categoryId ?? previous.categoryId ?? '',
    }));
  };

  const handleSaveDraft = async () => {
    if (isSubmitting || isAiGenerating) return;
    setShowFieldValidation(true);

    if (formData.title.trim().length < 2) {
      setNotice({ type: 'error', text: 'Hãy nhập chức danh tuyển dụng rõ ràng.' });
      setActivePanel('brief');
      return;
    }
    if ((formData.yoe ?? 0) < 0) {
      setNotice({ type: 'error', text: 'Số năm kinh nghiệm không được âm.' });
      setActivePanel('brief');
      return;
    }
    if (!Number.isInteger(formData.vacancyCount) || formData.vacancyCount < 1) {
      setNotice({ type: 'error', text: 'Số lượng tuyển phải là số nguyên từ 1 trở lên.' });
      setActivePanel('brief');
      return;
    }
    if ((formData.salaryFrom ?? 0) < 0 || (formData.salaryTo ?? 0) < 0
        || (formData.salaryFrom != null && formData.salaryTo != null
          && formData.salaryFrom > formData.salaryTo)) {
      setNotice({ type: 'error', text: 'Khoảng lương không hợp lệ.' });
      setActivePanel('brief');
      return;
    }
    if (!formData.description?.trim()) {
      setNotice({ type: 'error', text: 'Chưa có nội dung JD. Hãy sinh JD bằng AI hoặc nhập mô tả trước khi lưu.' });
      setActivePanel('preview');
      return;
    }
    if (!formData.categoryId) {
      setNotice({ type: 'error', text: 'Hãy chọn ngành nghề tuyển dụng từ dữ liệu hệ thống trước khi tạo Job.' });
      setActivePanel('brief');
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
      
      setNotice({ type: 'success', text: 'Tạo Job thành công.' });
      router.push('/dashboard/jobs');
    } catch (error: unknown) {
      console.error(error);
      setNotice({ type: 'error', text: 'Không tạo được Job: ' + (error instanceof Error ? error.message : String(error)) });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full rounded-2xl border border-glass-border bg-white/40 pb-24 shadow-xl backdrop-blur-md md:pb-0">
      {notice && (
        <div role={notice.type === 'error' ? 'alert' : 'status'} aria-live="polite" className={`m-4 rounded-xl px-4 py-3 text-sm font-semibold ${notice.type === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>
          {notice.text}
        </div>
      )}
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
              { id: 'brief', label: 'Soạn JD' },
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

      <details className="border-b border-glass-border bg-white/75 px-4 lg:px-6">
        <summary className="grid cursor-pointer list-none gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_220px] [&::-webkit-details-marker]:hidden">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-on-surface">Cấu hình publish (tùy chọn khi lưu nháp)</h3>
            <p className="mt-1 text-xs font-medium text-text-muted">
              Hoàn tất deadline và email trước khi publish; bạn vẫn có thể lưu JD nháp trước.
            </p>
          </div>
          {templateLoadError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {templateLoadError}
            </div>
          )}
        </summary>

        <div className="grid gap-3 pb-4 lg:grid-cols-2">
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
                <option key={form.id} value={form.id}>{form.scope === 'SYSTEM' ? '[Hệ thống] ' : '[Công ty] '}{form.formName}</option>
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
            <div key={index} className="grid gap-3 rounded-xl border border-glass-border bg-white/80 p-3 md:grid-cols-[54px_minmax(180px,1fr)_minmax(150px,1fr)_minmax(150px,1fr)_40px]">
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
                className="h-10 rounded-lg border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Email PASS...</option>
                {passForms.map((form) => (
                  <option key={form.id} value={form.id}>{form.scope === 'SYSTEM' ? '[Hệ thống] ' : '[Công ty] '}{form.formName}</option>
                ))}
              </select>
              <select
                value={round.failFormId ?? ''}
                onChange={(event) => updateRound(index, { failFormId: event.target.value || null })}
                className="h-10 rounded-lg border border-glass-border bg-white px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Email FAIL...</option>
                {failForms.map((form) => (
                  <option key={form.id} value={form.id}>{form.scope === 'SYSTEM' ? '[Hệ thống] ' : '[Công ty] '}{form.formName}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeRound(index)}
                disabled={(formData.rounds?.length ?? 0) <= 1}
                className="grid h-10 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                title="Xóa vòng"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </details>

      {/* Tablet/mobile show one intentional step. Desktop keeps brief and structured review together. */}
      <div className="grid grid-cols-1 gap-4 p-3 sm:p-4 xl:grid-cols-12 xl:items-start xl:gap-6 xl:p-6">
        <div className="space-y-4 xl:col-span-7">
          <AiJdGenerator
            currentData={formData}
            analysis={briefAnalysis}
            categories={categories}
            onBriefAnalyzed={handleBriefAnalyzed}
            onAiSuccess={handleAiSuccess}
            onGeneratingChange={setIsAiGenerating}
            className={`${activePanel === 'brief' ? 'flex' : 'hidden'} xl:flex`}
          >
            <JobInputForm
              data={formData}
              analysis={briefAnalysis}
              categories={categories}
              loadingCategories={loadingCategories}
              categoryError={categoryError}
              showValidation={showFieldValidation}
              onChange={handleFieldChange}
              className="border-slate-200 bg-slate-50/60 shadow-none"
            />
          </AiJdGenerator>
        </div>
        <JobLivePreview
          data={formData}
          onChange={handleFieldChange}
          onSave={handleSaveDraft}
          isSaving={isSubmitting}
          isAiGenerating={isAiGenerating}
          className={`${activePanel === 'preview' ? 'flex' : 'hidden'} xl:sticky xl:top-24 xl:flex xl:col-span-5 xl:max-h-[calc(100vh-7rem)]`}
        />
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-slate-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.12)] backdrop-blur md:hidden">
        <button type="button" onClick={() => setActivePanel('brief')} className="min-h-11 rounded-xl border border-orange-700 px-4 text-sm font-bold text-orange-800">Nhu cầu</button>
        <button type="button" onClick={() => void handleSaveDraft()} disabled={isSubmitting || isAiGenerating} className="min-h-11 rounded-xl bg-orange-700 px-4 text-sm font-bold text-white disabled:opacity-50">
          {isSubmitting ? 'Đang lưu...' : 'Lưu nháp'}
        </button>
      </div>
    </div>
  );
}
