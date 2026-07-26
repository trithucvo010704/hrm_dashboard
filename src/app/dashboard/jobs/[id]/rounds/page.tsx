"use client";

import React, { useCallback, useEffect, useState, use } from 'react';
import { JobRoundRequest, JobResponse } from '@/lib/types/job';
import { useRouter } from 'next/navigation';
import { JobService } from '@/lib/services/job.service';
import { FormService } from '@/lib/services/form.service';
import { FormResponse } from '@/lib/types/form';

export default function RoundsConfiguratorPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id: _jobId } = use(params);
  const [job, setJob] = useState<JobResponse | null>(null);
  const [passForms, setPassForms] = useState<FormResponse[]>([]);
  const [failForms, setFailForms] = useState<FormResponse[]>([]);
  const [rounds, setRounds] = useState<JobRoundRequest[]>([
    { roundIndex: 0, roundName: 'Đánh giá kỹ thuật', passFormId: null, failFormId: null },
    { roundIndex: 1, roundName: 'Thiết kế kiến trúc', passFormId: null, failFormId: null },
    { roundIndex: 2, roundName: 'Phỏng vấn văn hóa & nhân sự', passFormId: null, failFormId: null },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const loadJob = useCallback(async () => {
    try {
      setIsLoading(true);
      const [response, passTemplates, failTemplates] = await Promise.all([
        JobService.getJobById(_jobId),
        FormService.getForms('PASS'),
        FormService.getForms('FAIL'),
      ]);
      setJob(response);
      setPassForms(passTemplates);
      setFailForms(failTemplates);
      if (response.rounds?.length) {
        setRounds(response.rounds.map((round) => ({
          roundIndex: round.roundIndex,
          roundName: round.roundName,
          passFormId: round.passFormId ?? null,
          failFormId: round.failFormId ?? null,
        })));
      }
      setIsDirty(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [_jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleRoundNameChange = (index: number, newName: string) => {
    const newRounds = [...rounds];
    newRounds[index].roundName = newName;
    setRounds(newRounds);
    setIsDirty(true);
    setMessage(null);
  };

  const handleRoundFormChange = (index: number, field: 'passFormId' | 'failFormId', value: string) => {
    const newRounds = [...rounds];
    newRounds[index] = {
      ...newRounds[index],
      [field]: value || null,
    };
    setRounds(newRounds);
    setIsDirty(true);
    setMessage(null);
  };

  const handleAddRound = () => {
    setRounds([...rounds, { roundIndex: rounds.length, roundName: 'Vòng phỏng vấn mới', passFormId: null, failFormId: null }]);
    setIsDirty(true);
    setMessage(null);
  };

  const handleDeleteRound = (index: number) => {
    const newRounds = rounds.filter((_, i) => i !== index).map((r, i) => ({ ...r, roundIndex: i }));
    setRounds(newRounds);
    setIsDirty(true);
    setMessage(null);
  };

  const goToJobDetail = () => {
    router.push(`/dashboard/jobs/${_jobId}`);
  };

  const requestLeave = () => {
    if (isDirty) {
      setShowLeaveConfirm(true);
      return;
    }
    goToJobDetail();
  };

  const handleSave = async () => {
    const invalidRound = rounds.find((round) => !round.roundName.trim() || !round.passFormId || !round.failFormId);
    if (invalidRound) {
      setMessage({
        type: 'error',
        text: 'Mỗi vòng cần có tên vòng, mẫu email pass và mẫu email fail trước khi lưu.',
      });
      return;
    }
    setIsSaving(true);
    setMessage(null);
    try {
      await JobService.updateRounds(_jobId, rounds);
      setIsDirty(false);
      router.replace(`/dashboard/jobs/${_jobId}?rounds=updated`);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Đã có lỗi xảy ra khi lưu cấu hình vòng phỏng vấn.' });
    } finally {
      setIsSaving(false);
    }
  };

  const isLocked = Boolean(job?.roundCountLocked || job?.status === 'ACTIVE');
  const canSave = !isSaving && !isLocked && rounds.length > 0;

  return (
    <div className="mx-auto max-w-[1440px] py-4 sm:py-6 lg:py-8">
      <button
        type="button"
        onClick={requestLeave}
        className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:border-orange-200 hover:text-orange-700"
      >
        <span className="material-symbols-outlined text-xl">arrow_back</span>
        Quay lại chi tiết Job
      </button>

      {/* Header Section */}
      <section className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[#f97316] font-bold">3.3</span>
            <span className="text-[#64748B]">/</span>
            <span className="text-[#64748B] font-medium">Cấu hình</span>
          </div>
          <h2 className="text-3xl font-bold text-[#0d1c2f] mb-1">Cấu hình vòng phỏng vấn</h2>
          <div className="flex items-center gap-4 text-[#64748B]">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]">work</span>
              <span className="text-base">{isLoading ? 'Đang tải...' : job?.title || 'Tin tuyển dụng'}</span>
          </div>
            <div className="w-1 h-1 bg-[#64748B]/30 rounded-full"></div>
            <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]">hub</span>
              <span className="text-base">{job?.categoryName || 'Chưa phân loại'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-md px-6 py-4 rounded-xl shadow-lg border border-[#f97316]/10 flex items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#f97316] to-transparent animate-[scan_4s_linear_infinite]" />
          <div>
            <p className="text-xs font-semibold text-[#64748B] uppercase">Tổng số vòng</p>
            <p className="text-2xl font-semibold text-[#f97316]">
              {String(rounds.length).padStart(2, '0')}
            </p>
          </div>
          <div className="h-10 w-px bg-white/20"></div>
          <div>
            <p className="text-xs font-semibold text-[#64748B] uppercase">Trạng thái</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2.5 h-2.5 rounded-full ${isLocked ? 'bg-[#ba1a1a]' : 'bg-[#006c49]'}`}></span>
              <span className={`text-sm font-semibold ${isLocked ? 'text-[#ba1a1a]' : 'text-[#006c49]'}`}>
                {isLocked ? 'Đã khóa sau publish' : 'Đang thiết lập'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {message && (
        <div className={`mb-6 rounded-xl border px-4 py-3 text-sm font-semibold ${
          message.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-rose-200 bg-rose-50 text-rose-700'
        }`}>
          {message.text}
        </div>
      )}

      {(passForms.length === 0 || failForms.length === 0) && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <div className="font-bold">Thiếu thư viện mẫu email</div>
          <p className="mt-1">
            Cần ít nhất một mẫu PASS và một mẫu FAIL trong Settings trước khi cấu hình publish.
            <button
              type="button"
              onClick={() => router.push('/dashboard/settings')}
              className="ml-2 font-bold text-amber-900 underline"
            >
              Mở Settings
            </button>
          </p>
        </div>
      )}

      {/* Round Cards List */}
      <div className="space-y-4">
        {rounds.map((round, index) => (
          <div 
            key={index} 
            className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20 group hover:border-[#f97316]/30 transition-all duration-300"
          >
            <div className="flex items-start gap-6">
              <div className="cursor-grab active:cursor-grabbing text-[#64748B]/40 hover:text-[#f97316] transition-colors flex flex-col items-center">
                <span className="material-symbols-outlined">drag_indicator</span>
                <span className="mt-2 w-10 h-10 rounded-full bg-[#dde9ff] flex items-center justify-center font-bold text-[#f97316] border border-[#f97316]/10">
                  {index + 1}
                </span>
              </div>
              <div className="flex-1 grid grid-cols-1 gap-6">
                {/* Name Input */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#64748B]">Tên vòng</label>
                  <input 
                    disabled={isLocked}
                    className="w-full bg-white/50 border border-slate-200 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl px-4 py-2.5 text-base outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400" 
                    placeholder="Nhập tên vòng..." 
                    type="text" 
                    value={round.roundName}
                    onChange={(e) => handleRoundNameChange(index, e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#64748B]">Mẫu email PASS</label>
                    <select
                      disabled={isLocked}
                      value={round.passFormId ?? ''}
                      onChange={(e) => handleRoundFormChange(index, 'passFormId', e.target.value)}
                      className="w-full bg-white/50 border border-slate-200 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl px-4 py-2.5 text-base outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="">Chọn mẫu pass...</option>
                      {passForms.map((form) => (
                        <option key={form.id} value={form.id}>
                          {form.formName || 'Mẫu PASS'} ({form.templates.length} template)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#64748B]">Mẫu email FAIL</label>
                    <select
                      disabled={isLocked}
                      value={round.failFormId ?? ''}
                      onChange={(e) => handleRoundFormChange(index, 'failFormId', e.target.value)}
                      className="w-full bg-white/50 border border-slate-200 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl px-4 py-2.5 text-base outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="">Chọn mẫu fail...</option>
                      {failForms.map((form) => (
                        <option key={form.id} value={form.id}>
                          {form.formName || 'Mẫu FAIL'} ({form.templates.length} template)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => handleDeleteRound(index)}
                disabled={isLocked}
                aria-label={`Xóa vòng ${index + 1}`}
                className="p-2 text-[#64748B]/40 hover:text-[#ba1a1a] hover:bg-[#ffdad6]/20 rounded-xl transition-all self-start disabled:cursor-not-allowed disabled:opacity-30"
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-white/80 backdrop-blur-md rounded-2xl border border-[#f97316]/20 shadow-xl">
        <button 
          type="button"
          onClick={handleAddRound}
          disabled={isLocked}
          className="flex items-center gap-2 px-6 py-3 border-2 border-[#f97316]/30 text-[#f97316] hover:bg-[#f97316]/5 rounded-xl font-bold transition-all group disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="material-symbols-outlined group-hover:rotate-90 transition-transform">add</span>
          Thêm vòng
        </button>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button 
            type="button"
            onClick={requestLeave}
            className="px-8 py-3 text-[#584237] hover:bg-black/5 rounded-xl transition-colors font-medium"
          >
            Quay lại
          </button>
          <button 
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-12 py-3 bg-[#f97316] text-white rounded-xl font-bold text-lg shadow-lg transition-all ${!canSave ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[#f97316]/40 animate-[pulse-primary_2s_infinite]'}`}
          >
            {isSaving && <span className="material-symbols-outlined animate-spin">sync</span>}
            {isSaving ? 'Đang lưu...' : 'Lưu và quay lại'}
          </button>
        </div>
      </div>

      {/* Info Alert */}
      <div className="mt-8 p-4 bg-[#006398]/5 border border-[#006398]/20 rounded-xl flex items-start gap-4">
        <span className="material-symbols-outlined text-[#006398]">info</span>
        <div>
          <h4 className="font-bold text-[#006398] text-sm">Ghi chú cấu hình</h4>
          <p className="text-base text-[#004b74] mt-1">Các thay đổi đối với các vòng phỏng vấn sẽ ảnh hưởng đến tất cả các ứng viên hiện tại trong quy trình tuyển dụng này. Những ứng viên đã vượt qua một số vòng nhất định sẽ giữ nguyên trạng thái hiện tại của họ.</p>
        </div>
      </div>

      {showLeaveConfirm && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-rounds-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <span className="material-symbols-outlined">warning</span>
            </div>
            <h3 id="leave-rounds-title" className="mt-4 text-xl font-black text-slate-900">
              Bỏ thay đổi chưa lưu?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Bạn đã chỉnh cấu hình vòng phỏng vấn. Nếu quay lại bây giờ, những thay đổi này sẽ không được lưu.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                className="min-h-11 rounded-xl px-5 font-bold text-slate-700 hover:bg-slate-100"
              >
                Tiếp tục chỉnh
              </button>
              <button
                type="button"
                onClick={goToJobDetail}
                className="min-h-11 rounded-xl bg-rose-600 px-5 font-bold text-white hover:bg-rose-700"
              >
                Bỏ thay đổi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
