"use client";

import React, { useState, useEffect, use, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { JobService } from '@/lib/services/job.service';
import { EditJobModal } from '@/components/Jobs/EditJobModal';
import { JobResponse } from '@/lib/types/job';
import { formatSalaryRange } from '@/lib/formatters/salary';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';


export default function JobDetailsDashboard({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const [job, setJob] = useState<JobResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showConfirmPublish, setShowConfirmPublish] = useState(false);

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

  const handlePublish = async () => {
    setIsPublishing(true);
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
      alert('Đăng tuyển thất bại. Hãy kiểm tra lại vòng phỏng vấn.');
    } finally {
      setIsPublishing(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-text-muted">Đang tải dữ liệu...</div>;
  }

  if (!job) {
    return <div className="p-12 text-center text-error font-bold">Không tìm thấy thông tin tin tuyển dụng.</div>;
  }

  const isDraft = job.status === 'INACTIVE';
  const statusColor = isDraft ? 'text-secondary' : job.status === 'ACTIVE' ? 'text-primary' : 'text-error';
  const statusBg = isDraft ? 'bg-secondary/10' : job.status === 'ACTIVE' ? 'bg-primary/10' : 'bg-error/10';

  return (
    <div className="max-w-[1440px] mx-auto py-8 space-y-8">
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
          <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-glass-border bg-white/70 backdrop-blur-md shadow-sm text-on-surface font-semibold hover:bg-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">edit</span>
            Chỉnh sửa
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Info Bar */}
          <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm border border-glass-border grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Mức lương</p>
              <p className="font-bold text-on-surface">
                {formatSalaryRange(job.salaryFrom, job.salaryTo, job.unit)}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Địa điểm</p>
              <p className="font-bold text-on-surface truncate">{job.location || 'Chưa cập nhật'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Hình thức</p>
              <p className="font-bold text-on-surface">{job.workTime || 'Chưa cập nhật'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">Kinh nghiệm</p>
              <p className="font-bold text-on-surface">{job.yoe ? `${job.yoe} năm` : 'Không yêu cầu'}</p>
            </div>
          </div>

          {/* JD Content */}
          <div className="bg-surface-container-low p-8 rounded-2xl shadow-sm border border-glass-border">
            <h3 className="text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">description</span>
              Mô tả công việc
            </h3>
            <div className="prose prose-slate max-w-none 
              prose-headings:text-on-surface prose-headings:font-bold
              prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
              prose-p:text-on-surface-variant prose-p:leading-relaxed
              prose-li:text-on-surface-variant prose-li:my-1
              prose-strong:text-on-surface prose-strong:font-bold
              prose-a:text-primary hover:prose-a:text-primary-dark
              prose-ul:list-disc prose-ol:list-decimal">
              <ReactMarkdown>
                {job.description || '*Chưa có mô tả chi tiết*'}
              </ReactMarkdown>
            </div>
          </div>
        </div>

        {/* Right Column - Widgets */}
        <div className="space-y-6">
          {/* Publish Action Widget */}
          {isDraft && (
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 rounded-2xl border border-primary/20 shadow-md relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
              <h3 className="font-bold text-on-surface text-lg mb-2">Đăng tuyển ngay</h3>
              <p className="text-sm text-text-muted mb-6">Đưa tin tuyển dụng của bạn tiếp cận hàng ngàn ứng viên tiềm năng.</p>
              
              {!showConfirmPublish ? (
                <button 
                  onClick={() => setShowConfirmPublish(true)}
                  className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                  Publish Job
                </button>
              ) : (
                <div className="space-y-3 animate-[fade-in_0.2s_ease-out]">
                  <p className="text-sm font-semibold text-error text-center">Xác nhận đăng tuyển?</p>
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
            fetchJob(); // Reload data
          }}
        />
      )}
    </div>
  );
}
