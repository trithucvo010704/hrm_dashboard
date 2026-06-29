'use client';

import React, { useEffect, useState } from 'react';
import { ApplicationListItemResponse, ApplicationResponse, ApplicationStatusEnum, RoundResult } from '@/lib/types/application';
import { ApplicationService } from '@/lib/services/application.service';
import { X, Mail, Phone, Download, ZoomIn, Lock, Send, Share, MoveRight } from 'lucide-react';
import { InterviewSchedulerModal } from './InterviewSchedulerModal';

interface CandidateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: ApplicationListItemResponse | null;
}

const getStatusBadge = (status: ApplicationStatusEnum) => {
  switch (status) {
    case ApplicationStatusEnum.NEW:
      return <span className="px-3 py-1 rounded-full bg-primary-container/10 text-primary font-label-sm text-label-sm uppercase tracking-wider">MỚI</span>;
    case ApplicationStatusEnum.IN_PROCESS:
      return <span className="px-3 py-1 rounded-full bg-secondary-container/10 text-secondary font-label-sm text-label-sm uppercase tracking-wider">ĐANG XỬ LÝ</span>;
    case ApplicationStatusEnum.PASS:
      return <span className="px-3 py-1 rounded-full bg-[#6cf8bb]/10 text-secondary font-label-sm text-label-sm uppercase tracking-wider">ĐẠT</span>;
    case ApplicationStatusEnum.FAIL:
      return <span className="px-3 py-1 rounded-full bg-error-container text-error font-label-sm text-label-sm uppercase tracking-wider">KHÔNG ĐẠT</span>;
    default:
      return null;
  }
};

export function CandidateDrawer({ isOpen, onClose, candidate }: CandidateDrawerProps) {
  const [showScheduler, setShowScheduler] = useState(false);
  const [detail, setDetail] = useState<ApplicationResponse | null>(null);
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !candidate) return;
    let mounted = true;
    const candidateId = candidate.id;
    async function loadDetail() {
      try {
        const [applicationDetail, cv] = await Promise.all([
          ApplicationService.getById(candidateId),
          ApplicationService.getCvUrl(candidateId),
        ]);
        if (!mounted) return;
        setDetail(applicationDetail);
        setCvUrl(cv.available ? cv.url || null : null);
      } catch (error) {
        console.error(error);
        if (mounted) {
          setDetail(null);
          setCvUrl(null);
        }
      }
    }
    loadDetail();
    return () => {
      mounted = false;
    };
  }, [candidate, isOpen]);

  if (!isOpen || !candidate) return null;

  const jobTitle = detail?.jobTitle || candidate.jobTitle || 'Tin tuyển dụng';
  const phone = detail?.candidate.phone || candidate.candidatePhone || '---';

  const handleReject = async () => {
    setIsEvaluating(true);
    try {
      await ApplicationService.evaluate(candidate.id, {
        result: RoundResult.FAIL,
        note: 'Đánh rớt từ Candidate Drawer',
      });
      alert('Đã đánh rớt ứng viên.');
      onClose();
    } catch (error) {
      console.error(error);
      alert('Không đánh giá được ứng viên. Có thể vòng hiện tại đã được đánh giá.');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <>
      {/* Overlay Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm transition-opacity duration-500"
        onClick={onClose}
      />
      
      {/* Side Drawer */}
      <div 
        className="fixed right-0 top-0 h-full w-full md:w-[75%] lg:w-[60%] bg-white/80 backdrop-blur-[16px] shadow-2xl z-[60] flex flex-col animate-[slideIn_0.4s_cubic-bezier(0.16,1,0.3,1)] overflow-hidden border-l border-white/30"
      >
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
          .cv-container::-webkit-scrollbar { width: 6px; }
          .cv-container::-webkit-scrollbar-track { background: transparent; }
          .cv-container::-webkit-scrollbar-thumb { background: #e0c0b1; border-radius: 10px; }
          .pulse-orange { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
          @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        `}} />

        {/* Header Section */}
        <header className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-glass-border">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden shadow-lg border-2 border-white flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                alt={candidate.candidateFullName} 
                className="w-full h-full object-cover" 
                src={candidate.candidateAvatar || 'https://ui-avatars.com/api/?name=' + candidate.candidateFullName}
              />
            </div>
            <div className="flex flex-col">
              <h1 className="font-headline-md text-headline-md font-bold text-primary-container tracking-tight">{candidate.candidateFullName}</h1>
              <p className="font-label-md text-label-md text-on-surface-variant font-medium">{jobTitle}</p>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1 text-on-surface-variant/80 font-label-sm text-label-sm">
                  <Mail className="w-4 h-4" /> {candidate.candidateEmail}
                </div>
                <div className="flex items-center gap-1 text-on-surface-variant/80 font-label-sm text-label-sm">
                  <Phone className="w-4 h-4" /> {phone}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-2">
              {getStatusBadge(candidate.status)}
              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold">Vòng {candidate.currentRoundIndex + 1} / {candidate.totalRounds}</span>
            </div>
            <button 
              className="p-2 hover:bg-black/5 rounded-full transition-colors" 
              onClick={onClose}
            >
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>
        </header>

        {/* Tabs Navigation */}
        <nav className="px-6 border-b border-glass-border flex gap-8 shrink-0">
          <button className="py-4 border-b-2 border-primary-container text-primary-container font-label-md text-label-md font-semibold">Tổng quan</button>
          <button className="py-4 border-b-2 border-transparent text-on-surface-variant hover:text-primary-container transition-colors font-label-md text-label-md font-medium">Đánh giá</button>
          <button className="py-4 border-b-2 border-transparent text-on-surface-variant hover:text-primary-container transition-colors font-label-md text-label-md font-medium">Kinh nghiệm</button>
          <button className="py-4 border-b-2 border-transparent text-on-surface-variant hover:text-primary-container transition-colors font-label-md text-label-md font-medium">Nhận xét</button>
        </nav>

        {/* Main Split Content */}
        <main className="flex-grow flex overflow-hidden">
          {/* Left: CV Viewer */}
          <section className="flex-grow p-6 overflow-y-auto cv-container bg-surface-container-low/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant font-semibold">Sơ yếu lý lịch / CV</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (cvUrl) window.open(cvUrl, '_blank', 'noopener,noreferrer');
                  }}
                  disabled={!cvUrl}
                  className="p-2 bg-white/80 rounded-lg hover:bg-white shadow-sm transition-all flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" /> PDF
                </button>
                <button className="p-2 bg-white/80 rounded-lg hover:bg-white shadow-sm transition-all flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant">
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Structured Resume Layout */}
            <div className="bg-white p-10 rounded-xl shadow-lg border border-glass-border min-h-[800px] text-on-surface mb-8">
              <div className="border-b-2 border-primary-container pb-4 mb-8">
                <h2 className="text-3xl font-bold text-on-surface mb-2">{candidate.candidateFullName}</h2>
                <p className="text-on-surface-variant leading-relaxed">
                  Hồ sơ thật đã được ghi nhận cho vị trí {jobTitle}. CV gốc {cvUrl ? 'có thể mở bằng nút PDF phía trên.' : 'chưa được upload hoặc chưa sẵn sàng.'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-8">
                <div className="col-span-1 border-r border-glass-border pr-6">
                  <h4 className="font-bold text-primary-container mb-4 text-label-md uppercase tracking-wide">Chuyên môn</h4>
                  <ul className="space-y-2 text-sm text-on-surface-variant">
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-primary-container rounded-full"></span> React / Next.js</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-primary-container rounded-full"></span> Node.js / Go</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-primary-container rounded-full"></span> AWS / Kubernetes</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-primary-container rounded-full"></span> Python / ML-Ops</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-primary-container rounded-full"></span> PostgreSQL / Redis</li>
                  </ul>
                  <h4 className="font-bold text-primary-container mb-4 mt-8 text-label-md uppercase tracking-wide">Học vấn</h4>
                  <div className="mb-4">
                    <p className="font-semibold text-on-surface text-sm">Thạc sĩ Khoa học Máy tính</p>
                    <p className="text-xs text-on-surface-variant mt-1">Đại học Bách Khoa • 2018</p>
                  </div>
                </div>
                <div className="col-span-2">
                  <h4 className="font-bold text-primary-container mb-4 text-label-md uppercase tracking-wide">Kinh nghiệm chuyên môn</h4>
                  <div className="space-y-6">
                    <div className="group hover:bg-primary-container/5 hover:scale-[1.01] p-3 -mx-3 rounded-xl transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <p className="font-bold text-on-surface">Kỹ sư trưởng @ TechCorp</p>
                        <p className="text-xs text-on-surface-variant font-medium">2021 — Hiện tại</p>
                      </div>
                      <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">Thiết kế công cụ xử lý dữ liệu thời gian thực phục vụ hơn 5 triệu người dùng hàng ngày. Giảm 35% chi phí cơ sở hạ tầng thông qua điều phối container.</p>
                    </div>
                    <div className="group hover:bg-primary-container/5 hover:scale-[1.01] p-3 -mx-3 rounded-xl transition-all duration-300">
                      <div className="flex justify-between items-start">
                        <p className="font-bold text-on-surface">Lập trình viên cao cấp @ Fintek</p>
                        <p className="text-xs text-on-surface-variant font-medium">2018 — 2021</p>
                      </div>
                      <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">Phát triển API sổ cái cốt lõi với thời gian hoạt động 99,99%. Quản lý đội ngũ 6 kỹ sư tại 3 múi giờ khác nhau.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right: Evaluation History & Timeline */}
          <aside className="w-[300px] lg:w-[350px] shrink-0 border-l border-glass-border flex flex-col bg-white/40">
            <div className="p-6 border-b border-glass-border shrink-0">
              <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant font-semibold">Lịch sử</h3>
            </div>
            
            <div className="flex-grow p-6 overflow-y-auto space-y-8 cv-container">
              {detail?.roundHistory?.length ? (
                detail.roundHistory.map((round) => (
                  <div key={round.id} className="relative pl-6 border-l-2 border-[#6cf8bb]">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#006c49] ring-4 ring-[#6cf8bb]/30"></div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-label-md text-on-surface">Vòng {round.roundIndex + 1}: {round.roundName}</span>
                      <span className="text-xs text-text-muted mt-0.5">{round.confirmedAt ? new Date(round.confirmedAt).toLocaleString('vi-VN') : 'Chưa rõ thời gian'}</span>
                      <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#6cf8bb]/20 text-[#006c49] font-bold text-[10px] w-max uppercase tracking-wider">
                        {round.result}
                      </div>
                      {round.note && (
                        <p className="text-sm text-on-surface-variant mt-2 italic bg-white/50 p-3 rounded-xl border border-glass-border">
                          &quot;{round.note}&quot;
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="relative pl-6 border-l-2 border-primary-container border-dashed">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary-container ring-4 ring-primary-container/30 pulse-orange"></div>
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-label-md text-primary-container">Vòng hiện tại: {candidate.currentRoundIndex + 1}/{candidate.totalRounds}</span>
                    <span className="text-xs text-text-muted mt-0.5">Chưa có lịch sử đánh giá.</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Notes Input Area */}
            <div className="p-6 border-t border-glass-border shrink-0 bg-white/50">
              <div className="flex items-center justify-between mb-3">
                <span className="font-label-sm text-label-sm font-bold text-on-surface-variant uppercase tracking-wider text-[11px]">GHI CHÚ NỘI BỘ</span>
                <Lock className="w-4 h-4 text-text-muted" />
              </div>
              <div className="relative">
                <textarea 
                  className="w-full bg-white/90 border border-glass-border rounded-xl p-3 pb-10 text-sm focus:ring-2 focus:ring-primary-container/50 focus:border-primary-container transition-all h-28 resize-none shadow-inner" 
                  placeholder="Thêm nhận xét đánh giá..."
                />
                <button className="absolute bottom-2 right-2 p-2 bg-primary-container text-white rounded-lg hover:shadow-lg transition-all active:scale-95">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        </main>

        {/* Bottom Actions */}
        <footer className="p-6 bg-white/90 border-t border-glass-border flex items-center justify-between gap-6 shrink-0">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 text-on-surface-variant font-label-md text-sm font-medium hover:bg-surface-container-highest rounded-lg transition-all">
              <Share className="w-4 h-4" /> Chia sẻ hồ sơ
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleReject}
              disabled={isEvaluating}
              className="px-6 py-2 border-2 border-error/20 text-error font-bold rounded-xl hover:bg-error/5 transition-all text-sm"
            >
              {isEvaluating ? 'Đang xử lý...' : 'Đánh Rớt'}
            </button>
            <button 
              onClick={() => setShowScheduler(true)}
              className="px-6 py-2.5 bg-primary-container text-white font-bold rounded-xl shadow-[0_8px_16px_-4px_rgba(249,115,22,0.4)] hover:shadow-[0_12px_20px_-4px_rgba(249,115,22,0.5)] hover:-translate-y-0.5 transition-all active:scale-95 flex items-center gap-2 text-sm"
            >
              Chuyển sang vòng kế tiếp
              <MoveRight className="w-4 h-4" />
            </button>
          </div>
        </footer>
      </div>

      {/* Interview Scheduler Modal */}
      <InterviewSchedulerModal 
        isOpen={showScheduler}
        onClose={() => setShowScheduler(false)}
        candidate={candidate}
      />
    </>
  );
}
