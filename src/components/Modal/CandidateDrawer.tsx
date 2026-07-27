'use client';

import React, { useEffect, useState } from 'react';
import { ApplicationListItemResponse, ApplicationResponse, ApplicationStatusEnum, RoundResult } from '@/lib/types/application';
import { ApplicationService } from '@/lib/services/application.service';
import { X, Mail, Phone, Download, Lock, Share, MoveRight, CheckCircle2, Loader2 } from 'lucide-react';
import { InterviewSchedulerModal } from './InterviewSchedulerModal';
import { getStoredToken } from '@/lib/auth';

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

function resolveAuthenticatedCvProxyUrl(rawUrl: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  if (!apiBase || typeof window === 'undefined') return rawUrl;

  try {
    const source = new URL(rawUrl, window.location.origin);
    const target = new URL(apiBase);
    const sourceIsLocal = ['localhost', '127.0.0.1'].includes(source.hostname);
    const targetIsLocal = ['localhost', '127.0.0.1'].includes(target.hostname);

    if (sourceIsLocal && targetIsLocal && source.origin !== target.origin) {
      source.protocol = target.protocol;
      source.hostname = target.hostname;
      source.port = target.port;
      return source.toString();
    }
  } catch {
    return rawUrl;
  }

  return rawUrl;
}

export function CandidateDrawer({ isOpen, onClose, candidate }: CandidateDrawerProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'evaluation' | 'notes'>('overview');
  const [showScheduler, setShowScheduler] = useState(false);
  const [detail, setDetail] = useState<ApplicationResponse | null>(null);
  const [cvAccessUrl, setCvAccessUrl] = useState<string | null>(null);
  const [cvObjectUrl, setCvObjectUrl] = useState<string | null>(null);
  const [isCvLoading, setIsCvLoading] = useState(false);
  const [cvLoadError, setCvLoadError] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [pendingResult, setPendingResult] = useState<RoundResult | null>(null);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
    setDetail(null);
    setCvAccessUrl(null);
    setCvLoadError(null);
    setActiveTab('overview');
    setFeedback(null);
    setPendingResult(null);
    async function loadDetail() {
      try {
        const [applicationDetail, cvAccess] = await Promise.all([
          ApplicationService.getById(candidateId),
          ApplicationService.getCvAccess(candidateId),
        ]);
        if (!mounted) return;
        setDetail(applicationDetail);
        setCvAccessUrl(cvAccess.available ? cvAccess.url || null : null);
      } catch (error) {
        console.error(error);
        if (mounted) {
          setDetail(null);
          setCvAccessUrl(null);
        }
      }
    }
    loadDetail();
    return () => {
      mounted = false;
    };
  }, [candidate, isOpen]);

  useEffect(() => {
    let mounted = true;
    let objectUrl: string | null = null;

    setCvObjectUrl(null);
    setCvLoadError(null);

    if (!isOpen || !cvAccessUrl) {
      setIsCvLoading(false);
      return;
    }

    async function loadCvBlob() {
      setIsCvLoading(true);
      try {
        const token = getStoredToken();
        if (!token) {
          throw new Error('Phiên đăng nhập không còn hợp lệ.');
        }

        // The Backend URL is an authenticated proxy, not a presigned/public
        // object URL. Never append the access token to its query string.
        const response = await fetch(resolveAuthenticatedCvProxyUrl(cvAccessUrl as string), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Không tải được CV (${response.status}).`);
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        if (mounted) {
          setCvObjectUrl(objectUrl);
        }
      } catch (error) {
        if (mounted) {
          setCvLoadError(error instanceof Error ? error.message : 'Không tải được CV.');
        }
      } finally {
        if (mounted) {
          setIsCvLoading(false);
        }
      }
    }

    loadCvBlob();

    return () => {
      mounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [cvAccessUrl, isOpen]);

  if (!isOpen || !candidate) return null;

  const jobTitle = detail?.jobTitle || candidate.jobTitle || 'Tin tuyển dụng';
  const phone = detail?.candidate.phone || candidate.candidatePhone || '---';
  const currentRoundIndex = detail?.currentRoundIndex ?? candidate.currentRoundIndex ?? 0;
  const totalRounds = detail?.totalRounds ?? candidate.totalRounds ?? 1;
  const displayRound = Math.min(currentRoundIndex + 1, totalRounds);
  const isFinalRound = displayRound >= totalRounds;
  const currentStatus = detail?.status ?? candidate.status;
  const isCompleted = currentStatus === ApplicationStatusEnum.PASS || currentStatus === ApplicationStatusEnum.FAIL;

  const handleEvaluate = async (result: RoundResult) => {
    setIsEvaluating(true);
    try {
      const response = await ApplicationService.evaluate(candidate.id, {
        result,
        note: note.trim() || undefined,
      });
      if (result === RoundResult.PASS && !response.isCompleted) {
        setFeedback({ type: 'success', text: `Ứng viên đã qua vòng ${response.evaluatedRoundIndex + 1}. Vòng tiếp theo: ${response.nextRoundName || `Vòng ${(response.nextRoundIndex ?? 0) + 1}`}.` });
      } else if (result === RoundResult.PASS) {
        setFeedback({ type: 'success', text: 'Đã ghi nhận trúng tuyển. Email kết quả đang được hệ thống xử lý.' });
      } else {
        setFeedback({ type: 'success', text: 'Đã ghi nhận không đạt. Email kết quả đang được hệ thống xử lý.' });
      }
      setDetail(await ApplicationService.getById(candidate.id));
      setPendingResult(null);
    } catch (error) {
      console.error(error);
      setFeedback({ type: 'error', text: 'Không đánh giá được ứng viên. Có thể vòng hiện tại đã được đánh giá.' });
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
        <header className="flex flex-col items-start justify-between gap-4 border-b border-glass-border p-4 sm:p-6 md:flex-row md:items-center">
          <div className="flex min-w-0 items-center gap-4">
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
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="flex min-w-0 items-center gap-1 break-all text-on-surface-variant/80 font-label-sm text-label-sm">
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
              {getStatusBadge(currentStatus)}
              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold">Vòng {displayRound} / {totalRounds}</span>
            </div>
            <button 
              type="button"
              aria-label="Đóng hồ sơ ứng viên"
              className="p-2 hover:bg-black/5 rounded-full transition-colors" 
              onClick={onClose}
            >
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>
        </header>

        {/* Tabs Navigation */}
        <nav role="tablist" aria-label="Thông tin ứng viên" className="flex shrink-0 gap-5 overflow-x-auto border-b border-glass-border px-4 sm:px-6">
          {([
            ['overview', 'Tổng quan / CV'],
            ['evaluation', 'Đánh giá'],
            ['notes', 'Nhận xét'],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={activeTab === id} aria-controls={`candidate-panel-${id}`} onClick={() => setActiveTab(id)} className={`whitespace-nowrap border-b-2 py-4 text-sm font-semibold ${activeTab === id ? 'border-primary-container text-primary-container' : 'border-transparent text-on-surface-variant hover:text-primary-container'}`}>
              {label}
            </button>
          ))}
        </nav>
        {feedback && <div role={feedback.type === 'error' ? 'alert' : 'status'} aria-live="polite" className={`mx-4 mt-3 rounded-xl px-4 py-3 text-sm font-semibold sm:mx-6 ${feedback.type === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>{feedback.text}</div>}

        {/* Main Split Content */}
        <main className="flex min-h-0 flex-grow flex-col overflow-hidden md:flex-row">
          {/* Left: CV Viewer */}
          <section id="candidate-panel-overview" role="tabpanel" className={`${activeTab === 'overview' ? 'block' : 'hidden'} flex-grow overflow-y-auto bg-surface-container-low/50 p-4 sm:p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant font-semibold">Sơ yếu lý lịch / CV</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (cvObjectUrl) window.open(cvObjectUrl, '_blank', 'noopener,noreferrer');
                  }}
                  disabled={!cvObjectUrl}
                  className="p-2 bg-white/80 rounded-lg hover:bg-white shadow-sm transition-all flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" /> PDF
                </button>
              </div>
            </div>
            <div className="min-h-[60dvh] overflow-hidden rounded-xl border border-glass-border bg-white shadow-lg md:min-h-[800px]">
              {isCvLoading ? (
                <div className="flex min-h-[800px] flex-col items-center justify-center gap-3 p-10 text-center text-on-surface-variant">
                  <Loader2 className="h-10 w-10 animate-spin text-primary-container" />
                  <h2 className="text-xl font-bold text-on-surface">Đang tải CV</h2>
                  <p className="max-w-md text-sm leading-6">
                    Hệ thống đang lấy file CV qua phiên đăng nhập hiện tại.
                  </p>
                </div>
              ) : cvObjectUrl ? (
                <iframe
                  title={`CV của ${candidate.candidateFullName}`}
                  src={cvObjectUrl}
                  onError={() => setCvLoadError('Trình duyệt không thể hiển thị bản xem trước CV.')}
                  className="h-[70dvh] w-full border-0 bg-white md:h-[800px]"
                />
              ) : cvLoadError ? (
                <div className="flex min-h-[800px] flex-col items-center justify-center gap-3 p-10 text-center text-on-surface-variant">
                  <Download className="h-10 w-10 text-error" />
                  <h2 className="text-xl font-bold text-on-surface">Không tải được CV</h2>
                  <p className="max-w-md text-sm leading-6">{cvLoadError}</p>
                </div>
              ) : (
                <div className="flex min-h-[800px] flex-col items-center justify-center gap-3 p-10 text-center text-on-surface-variant">
                  <Download className="h-10 w-10 text-text-muted" />
                  <h2 className="text-xl font-bold text-on-surface">CV chưa sẵn sàng</h2>
                  <p className="max-w-md text-sm leading-6">
                    Hồ sơ đã được ghi nhận cho vị trí {jobTitle}, nhưng file CV chưa upload hoặc storage chưa trả URL xem.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Right: Evaluation History & Timeline */}
          <aside id={`candidate-panel-${activeTab}`} role="tabpanel" className={`${activeTab === 'evaluation' || activeTab === 'notes' ? 'flex' : 'hidden'} min-h-0 w-full flex-1 flex-col bg-white/40 md:w-[350px] md:flex-none md:border-l md:border-glass-border`}>
            <div className="p-6 border-b border-glass-border shrink-0">
              <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant font-semibold">Lịch sử</h3>
            </div>
            
            <div className={`${activeTab === 'evaluation' ? 'block' : 'hidden'} flex-grow space-y-8 overflow-y-auto p-6 cv-container`}>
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
                    <span className="font-bold text-label-md text-primary-container">Vòng hiện tại: {displayRound}/{totalRounds}</span>
                    <span className="text-xs text-text-muted mt-0.5">Chưa có lịch sử đánh giá.</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Notes Input Area */}
            <div className={`${activeTab === 'notes' ? 'block' : 'hidden'} shrink-0 border-t border-glass-border bg-white/50 p-6`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-label-sm text-label-sm font-bold text-on-surface-variant uppercase tracking-wider text-[11px]">GHI CHÚ NỘI BỘ</span>
                <Lock className="w-4 h-4 text-text-muted" />
              </div>
              <div className="relative">
                <textarea 
                  className="h-28 w-full resize-none rounded-xl border border-glass-border bg-white/90 p-3 text-sm shadow-inner transition-all focus:border-primary-container focus:ring-2 focus:ring-primary-container/50"
                  placeholder="Nhận xét cho vòng hiện tại..."
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>
              <p className="mt-2 text-xs leading-5 text-text-muted">
                Nhận xét được lưu cùng kết quả khi HR chọn Pass hoặc Fail vòng hiện tại.
              </p>
            </div>
          </aside>
        </main>

        {/* Bottom Actions */}
        <footer className="grid shrink-0 gap-3 border-t border-glass-border bg-white/90 p-3 sm:p-4 md:flex md:items-center md:justify-between md:p-6">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 text-on-surface-variant font-label-md text-sm font-medium hover:bg-surface-container-highest rounded-lg transition-all">
              <Share className="w-4 h-4" /> Chia sẻ hồ sơ
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:flex md:items-center">
            {!isCompleted && (
              <button
                onClick={() => setShowScheduler(true)}
                className="px-5 py-2.5 border border-glass-border text-on-surface-variant font-bold rounded-xl hover:bg-surface-container transition-all text-sm"
              >
                Đặt lịch phỏng vấn
              </button>
            )}
            <button 
              onClick={() => setPendingResult(RoundResult.FAIL)}
              disabled={isEvaluating || isCompleted}
              className="px-6 py-2 border-2 border-error/20 text-error font-bold rounded-xl hover:bg-error/5 transition-all text-sm"
            >
              {isEvaluating ? 'Đang xử lý...' : 'Fail vòng này'}
            </button>
            <button 
              onClick={() => setPendingResult(RoundResult.PASS)}
              disabled={isEvaluating || isCompleted}
              className="px-6 py-2.5 bg-primary-container text-white font-bold rounded-xl shadow-[0_8px_16px_-4px_rgba(249,115,22,0.4)] hover:shadow-[0_12px_20px_-4px_rgba(249,115,22,0.5)] hover:-translate-y-0.5 transition-all active:scale-95 flex items-center gap-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isFinalRound ? 'Chốt trúng tuyển' : 'Pass sang vòng sau'}
              {isFinalRound ? <CheckCircle2 className="w-4 h-4" /> : <MoveRight className="w-4 h-4" />}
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

      {pendingResult && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/45 p-4" role="presentation">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="evaluation-confirm-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 id="evaluation-confirm-title" className="text-xl font-black text-slate-900">
              {pendingResult === RoundResult.PASS
                ? isFinalRound ? 'Xác nhận chốt trúng tuyển' : 'Xác nhận cho qua vòng'
                : 'Xác nhận không đạt'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Bạn đang đánh giá <strong>{candidate.candidateFullName}</strong> cho vị trí <strong>{jobTitle}</strong>.
              Sau khi xác nhận, hệ thống sẽ lưu kết quả và xử lý email theo mẫu đã cấu hình.
            </p>
            {isFinalRound && pendingResult === RoundResult.PASS && (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">
                Đây là vòng cuối. Ứng viên sẽ được chuyển sang trạng thái trúng tuyển.
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isEvaluating}
                onClick={() => setPendingResult(null)}
                className="min-h-11 rounded-xl border border-slate-200 px-5 font-bold text-slate-700"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={isEvaluating}
                onClick={() => void handleEvaluate(pendingResult)}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 font-bold text-white disabled:opacity-60 ${
                  pendingResult === RoundResult.PASS ? 'bg-orange-600' : 'bg-red-600'
                }`}
              >
                {isEvaluating && <Loader2 className="size-4 animate-spin" />}
                {isEvaluating ? 'Đang xử lý…' : 'Xác nhận kết quả'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
