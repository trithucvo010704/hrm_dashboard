"use client";

import React, { useState, useEffect, use, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { JobService } from '@/lib/services/job.service';
import { EditJobModal } from '@/components/Jobs/EditJobModal';
import { JobDescriptionView } from '@/components/Jobs/JobDescriptionView';
import { JobResponse } from '@/lib/types/job';
import { formatSalaryRange } from '@/lib/formatters/salary';
import confetti from 'canvas-confetti';


export default function JobDetailsDashboard({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const [job, setJob] = useState<JobResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showConfirmPublish, setShowConfirmPublish] = useState(false);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);
  const [pageMessage, setPageMessage] = useState<string | null>(null);

  const fetchJob = useCallback(async () => {
    try {
      setLoading(true);
      const res = await JobService.getJobById(id);
      setJob(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('rounds') !== 'updated') return;

    setPageMessage('Đã lưu cấu hình vòng phỏng vấn và quay lại chi tiết Job.');
    url.searchParams.delete('rounds');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const handlePublish = async () => {
    setIsPublishing(true);
    setPublishMessage(null);
    try {
      await JobService.publishJob(id);
      
      // Fire confetti
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: ReturnType<typeof setInterval> = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
      }, 250);

      setShowConfirmPublish(false);
      // Reload job data
      fetchJob();
    } catch (error) {
      console.error(error);
      setPublishMessage(error instanceof Error ? error.message : 'Đăng tuyển thất bại. Hãy kiểm tra lại cấu hình job.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDeleteDraft = async () => {
    if (!job || job.status !== 'INACTIVE') return;
    const confirmed = window.confirm('Xóa bản nháp này? Bản nháp chưa publish nên chưa ảnh hưởng ứng viên.');
    if (!confirmed) return;
    try {
      await JobService.deleteJob(job.id);
      router.push('/dashboard/jobs');
    } catch (error) {
      console.error(error);
      setPublishMessage(error instanceof Error ? error.message : 'Xóa bản nháp thất bại.');
    }
  };

  const publishIssues = useMemo(() => {
    if (!job) return [];
    const issues: string[] = [];
    if (!job.title?.trim()) issues.push('Thiếu tiêu đề job.');
    if (!job.description?.trim()) issues.push('Thiếu nội dung JD.');
    if (!job.location?.trim()) issues.push('Thiếu địa điểm làm việc.');
    if (!job.deadline) issues.push('Thiếu hạn nộp hồ sơ.');
    if (!job.applyConfirmFormId) issues.push('Thiếu mẫu email xác nhận ứng tuyển.');
    if (!job.rounds?.length) issues.push('Chưa cấu hình vòng tuyển dụng.');
    if (job.rounds?.length !== job.roundCount) issues.push('Số vòng cấu hình chưa khớp roundCount.');
    job.rounds?.forEach((round, index) => {
      const label = round.roundName || `Vòng ${index + 1}`;
      if (!round.roundName?.trim()) issues.push(`Vòng ${index + 1} thiếu tên.`);
      const missingTemplates = [
        !round.passFormId ? 'PASS' : '',
        !round.failFormId ? 'FAIL' : '',
      ].filter(Boolean);
      if (missingTemplates.length) {
        issues.push(`${label} thiếu mẫu email ${missingTemplates.join(' và ')}.`);
      }
    });
    return issues;
  }, [job]);

  if (loading) {
    return <div className="p-12 text-center text-text-muted">Đang tải dữ liệu...</div>;
  }

  if (!job) {
    return <div className="p-12 text-center text-error font-bold">Không tìm thấy thông tin tin tuyển dụng.</div>;
  }

  const isDraft = job.status === 'INACTIVE';
  const statusColor = isDraft ? 'text-secondary' : job.status === 'ACTIVE' ? 'text-primary' : 'text-error';
  const statusBg = isDraft ? 'bg-secondary/10' : job.status === 'ACTIVE' ? 'bg-primary/10' : 'bg-error/10';
  const canPublish = isDraft && publishIssues.length === 0;

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 py-4 sm:space-y-6 sm:py-6 lg:space-y-8 lg:py-8">
      {pageMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl">check_circle</span>
            {pageMessage}
          </span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setPageMessage(null)}
            className="grid h-7 w-7 place-items-center rounded-lg hover:bg-emerald-100"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <nav className="flex items-center gap-2 text-text-muted mb-2 font-medium text-xs">
            <span className="cursor-pointer hover:text-primary" onClick={() => router.push('/dashboard/jobs')}>Jobs</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-primary font-bold">Chi tiết</span>
          </nav>
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold text-on-surface tracking-tight">{job.title}</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColor} ${statusBg}`}>
              {job.status === 'INACTIVE' ? 'Bản nháp' : job.status === 'ACTIVE' ? 'Đang mở' : 'Đã đóng'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isDraft ? (
            <>
              <button
                onClick={handleDeleteDraft}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 bg-white/70 backdrop-blur-md shadow-sm text-rose-600 font-semibold hover:bg-rose-50 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
                Xóa nháp
              </button>
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-glass-border bg-white/70 backdrop-blur-md shadow-sm text-on-surface font-semibold hover:bg-white transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">edit</span>
                Chỉnh sửa
              </button>
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-500">
              Job đã publish nên nội dung bị khóa
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Info Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-glass-border bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Mức lương</p>
              <p className="font-bold text-on-surface">
                {formatSalaryRange(job.salaryFrom, job.salaryTo, job.unit)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Địa điểm</p>
              <p className="break-words font-bold text-on-surface">{job.location || 'Chưa xác định'}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Hình thức</p>
              <p className="font-bold text-on-surface">{job.workTime || 'Chưa xác định'}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Kinh nghiệm</p>
              <p className="font-bold text-on-surface">{job.yoe ? `${job.yoe} năm` : 'Chưa xác định'}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Số lượng tuyển</p>
              <p className="font-bold text-on-surface">{job.vacancyCount || 1} vị trí</p>
            </div>
          </div>

          {/* JD Content */}
          <section className="overflow-hidden rounded-2xl border border-glass-border bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <h3 className="flex items-center gap-2 text-xl font-black text-on-surface">
                <span className="material-symbols-outlined text-primary">description</span>
                Mô tả công việc
              </h3>
              <p className="mt-1 text-sm text-text-muted">
                Nội dung chi tiết về vai trò, trách nhiệm và tiêu chí tuyển dụng.
              </p>
            </div>
            <div className="px-6 py-6 sm:px-8 sm:py-8">
              <JobDescriptionView description={job.description} />
            </div>
          </section>
        </div>

        {/* Right Column - Widgets */}
        <div className="space-y-6">
          {/* Publish Action Widget */}
          {isDraft && (
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 rounded-2xl border border-primary/20 shadow-md relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
              <h3 className="font-bold text-on-surface text-lg mb-2">Đăng tuyển ngay</h3>
              <p className="text-sm text-text-muted mb-4">Tin chỉ publish được khi JD, deadline và email theo vòng đã đủ.</p>
              {publishMessage && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                  {publishMessage}
                </div>
              )}
              {publishIssues.length > 0 && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-800">Cần hoàn tất trước khi publish</p>
                  <ul className="mt-2 space-y-1 text-sm font-medium text-amber-800">
                    {publishIssues.slice(0, 6).map((issue) => (
                      <li key={issue} className="flex gap-2">
                        <span>•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                    {publishIssues.length > 6 && (
                      <li className="text-xs font-bold">Còn {publishIssues.length - 6} lỗi khác.</li>
                    )}
                  </ul>
                </div>
              )}
              
              {!showConfirmPublish ? (
                <button 
                  onClick={() => canPublish && setShowConfirmPublish(true)}
                  disabled={!canPublish}
                  className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                  Publish JD
                </button>
              ) : (
                <div className="space-y-3 animate-[fade-in_0.2s_ease-out]">
                  <p className="text-sm font-semibold text-error text-center">Publish xong job sẽ bị khóa chỉnh sửa. Xác nhận?</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setShowConfirmPublish(false)}
                      className="flex-1 py-2 bg-white text-text-muted font-bold rounded-xl border border-glass-border hover:bg-black/5 transition-all"
                    >
                      Hủy
                    </button>
                    <button 
                      onClick={handlePublish}
                      disabled={isPublishing}
                      className="flex-1 py-2 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
                    >
                      {isPublishing ? 'Đang xử lý...' : 'Đồng ý'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Rounds Widget */}
          <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm border border-glass-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary">alt_route</span>
                Vòng phỏng vấn
              </h3>
              <span className="bg-tertiary/10 text-tertiary font-bold px-2 py-0.5 rounded text-sm">{job.roundCount || 0} vòng</span>
            </div>
            <p className="text-sm text-text-muted mb-6">Cấu hình các bước phỏng vấn và đánh giá ứng viên.</p>
            <button 
              onClick={() => router.push(`/dashboard/jobs/${job.id}/rounds`)}
              className="w-full py-2.5 bg-white text-on-surface font-semibold rounded-xl border border-glass-border hover:bg-black/5 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">settings</span>
              Cấu hình vòng
            </button>
          </div>

          {/* Candidates Widget */}
          <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm border border-glass-border">
             <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">groups</span>
                Ứng viên
              </h3>
              <span className="bg-secondary/10 text-secondary font-bold px-2 py-0.5 rounded text-sm">0 mới</span>
            </div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex -space-x-3">
                {/* Mock avatars */}
                <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-500">?</div>
                <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-500">?</div>
              </div>
              <p className="text-xs text-text-muted">Chưa có ứng viên nào.</p>
            </div>

            <button 
              className="w-full py-2.5 bg-white text-on-surface font-semibold rounded-xl border border-glass-border hover:bg-black/5 transition-all flex items-center justify-center gap-2 opacity-70 cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[20px]">view_kanban</span>
              Xem phễu (Sắp ra mắt)
            </button>
          </div>
        </div>
      </div>

      {isEditing && (
        <EditJobModal 
          job={job}
          onClose={() => setIsEditing(false)}
          onSuccess={() => {
            setIsEditing(false);
            setPageMessage('Đã lưu thay đổi của bản nháp.');
            fetchJob();
          }}
        />
      )}
    </div>
  );
}
