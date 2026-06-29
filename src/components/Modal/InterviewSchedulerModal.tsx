'use client';

import React, { useState } from 'react';
import { ApplicationListItemResponse } from '@/lib/types/application';
import { InterviewService } from '@/lib/services/interview.service';
import { X, Calendar, Clock, Bot, Send, RefreshCcw, Edit2 } from 'lucide-react';

interface InterviewSchedulerModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: ApplicationListItemResponse | null;
}

export function InterviewSchedulerModal({ isOpen, onClose, candidate }: InterviewSchedulerModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('45');
  const [format, setFormat] = useState('online');
  const [note, setNote] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  if (!isOpen || !candidate) return null;

  const handleSubmit = async () => {
    if (!date || !time) {
      alert('Vui lòng chọn ngày và giờ phỏng vấn'); // Zero Silent Failure basic validation
      return;
    }
    
    setIsSending(true);
    
    const payload = {
      applicationId: candidate.id,
      candidateName: candidate.candidateFullName,
      candidateEmail: candidate.candidateEmail,
      jobTitle: candidate.jobTitle || 'Tin tuyển dụng',
      proposedDate: date,
      proposedTime: time,
      durationMinutes: parseInt(duration),
      interviewType: format,
      notes: note
    };

    try {
      await InterviewService.schedule(payload);
      setIsSending(false);
      alert('Đã gửi lịch phỏng vấn và email thành công!');
      onClose();
    } catch (error) {
      console.error(error);
      setIsSending(false);
      alert('Không gửi được lịch phỏng vấn. Vui lòng kiểm tra cấu hình Email/AI.');
    }
  };

  return (
    <>
      {/* Modal Overlay */}
      <div 
        className="fixed inset-0 z-[70] bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300"
        onClick={onClose}
      >
        {/* Modal Content */}
        <div 
          className="relative w-full max-w-5xl max-h-[90vh] bg-white/80 backdrop-blur-[16px] border border-glass-border shadow-2xl rounded-xl flex flex-col overflow-hidden animate-[zoomIn_0.3s_cubic-bezier(0.16,1,0.3,1)]"
          onClick={e => e.stopPropagation()}
        >
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes zoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            @keyframes scan { 0% { top: 0; opacity: 0; } 50% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
            .ai-scan-line { height: 2px; background: linear-gradient(90deg, transparent, #F97316, transparent); position: absolute; width: 100%; top: 0; animation: scan 3s linear infinite; }
          `}} />

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-glass-border shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-container/10 rounded-lg">
                <Bot className="w-6 h-6 text-primary-container" />
              </div>
              <h2 className="font-headline-md text-xl font-bold text-on-surface">Đặt lịch phỏng vấn với AI Agent 4</h2>
            </div>
            <button 
              className="p-2 hover:bg-surface-container rounded-full transition-colors duration-200"
              onClick={onClose}
            >
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Left Column: Scheduler Form */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-primary-container" />
                  <span className="font-label-md text-label-md text-primary-container uppercase tracking-wider font-bold">Thông tin buổi phỏng vấn</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Họ tên ứng viên</label>
                    <input 
                      className="w-full px-4 py-2.5 bg-white/60 border border-glass-border rounded-lg focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all font-body-md text-body-md text-on-surface" 
                      type="text" 
                      value={candidate.candidateFullName}
                      readOnly
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Vị trí</label>
                    <input 
                      className="w-full px-4 py-2.5 bg-surface-container-low border border-glass-border rounded-lg font-body-md text-body-md text-on-surface-variant cursor-not-allowed opacity-80" 
                      readOnly 
                      type="text" 
                      value={candidate.jobTitle || 'Tin tuyển dụng'} 
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Ngày phỏng vấn <span className="text-error">*</span></label>
                    <input 
                      className="w-full px-4 py-2.5 bg-white/60 border border-glass-border rounded-lg focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all font-body-md text-body-md" 
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Giờ phỏng vấn <span className="text-error">*</span></label>
                    <div className="relative">
                      <input 
                        className="w-full pl-10 pr-4 py-2.5 bg-white/60 border border-glass-border rounded-lg focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all font-body-md text-body-md" 
                        type="time"
                        value={time}
                        onChange={e => setTime(e.target.value)}
                      />
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4 pointer-events-none" />
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Thời lượng (Phút)</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-white/60 border border-glass-border rounded-lg focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all font-body-md text-body-md"
                      value={duration}
                      onChange={e => setDuration(e.target.value)}
                    >
                      <option value="30">30 phút</option>
                      <option value="45">45 phút</option>
                      <option value="60">60 phút</option>
                      <option value="90">90 phút</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Hình thức</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-white/60 border border-glass-border rounded-lg focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all font-body-md text-body-md"
                      value={format}
                      onChange={e => setFormat(e.target.value)}
                    >
                      <option value="online">Trực tuyến (Online Meeting)</option>
                      <option value="offline">Trực tiếp (Offline - Tại văn phòng)</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Ghi chú cho ứng viên</label>
                  <textarea 
                    className="w-full px-4 py-2.5 bg-white/60 border border-glass-border rounded-lg focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container transition-all font-body-md text-body-md resize-none" 
                    placeholder="Yêu cầu chuẩn bị máy tính, portfolio..." 
                    rows={3}
                    value={note}
                    onChange={e => setNote(e.target.value)}
                  />
                </div>
              </div>
              
              {/* Right Column: AI Email Editor */}
              <div className="relative flex flex-col bg-surface-container-low/50 rounded-xl border border-glass-border p-6 overflow-hidden h-full min-h-[400px]">
                <div className="ai-scan-line" />
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-primary-container" />
                    <span className="font-label-md text-label-md text-on-surface uppercase tracking-wider font-bold">AI Agent 4 - Soạn thảo Email</span>
                  </div>
                  <div className="px-2 py-1 bg-primary-container/10 rounded-full text-[10px] font-bold text-primary-container border border-primary-container/20 animate-pulse">
                    AI PROCESSING
                  </div>
                </div>
                
                <div className="space-y-4 flex-1 flex flex-col">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Tiêu đề Email</label>
                    <input 
                      className="w-full px-4 py-2 bg-white/60 border border-glass-border rounded-lg font-body-md text-body-md focus:ring-primary-container focus:border-primary-container" 
                      type="text" 
                      defaultValue={`Thư mời phỏng vấn vị trí ${candidate.jobTitle || 'Tin tuyển dụng'} - VTT Careers`}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="font-label-sm text-label-sm text-on-surface-variant font-medium">Nội dung Email</label>
                    <div className="flex-1 bg-white/80 border border-glass-border rounded-lg p-4 font-body-md text-body-md text-on-surface-variant overflow-y-auto h-[250px]">
                      <p className="mb-3">Thân gửi <strong>{candidate.candidateFullName}</strong>,</p>
                      <p className="mb-3">Cảm ơn bạn đã quan tâm đến vị trí <strong>{candidate.jobTitle || 'Tin tuyển dụng'}</strong> tại VTT Careers. Sau khi xem xét hồ sơ ấn tượng của bạn, chúng tôi rất mong muốn được trao đổi trực tiếp để hiểu rõ hơn về kinh nghiệm của bạn.</p>
                      <p className="mb-3">VTT Careers trân trọng mời bạn tham gia buổi phỏng vấn trực tuyến với đội ngũ kỹ thuật của chúng tôi vào:</p>
                      <div className="bg-primary-container/5 border-l-4 border-primary-container p-3 mb-3 rounded-r-lg">
                        <p><strong>Thời gian:</strong> {time ? time : '[Giờ]'}, {date ? date : '[Ngày]'}</p>
                        <p><strong>Hình thức:</strong> {format === 'online' ? 'Trực tuyến qua Microsoft Teams' : 'Trực tiếp tại văn phòng'}</p>
                        {format === 'online' && (
                          <p><strong>Link tham gia:</strong> <span className="text-[#00a2f4] underline cursor-pointer">join.vttcareers.com/interview-ax-221</span></p>
                        )}
                      </div>
                      {note && (
                        <div className="mb-3 p-3 bg-[#e6eeff] rounded-lg">
                          <p><strong>Lưu ý thêm:</strong> {note}</p>
                        </div>
                      )}
                      <p className="mb-3">Vui lòng xác nhận sự tham gia của bạn bằng cách phản hồi lại email này. Chúc bạn một ngày làm việc hiệu quả!</p>
                      <p>Trân trọng,<br/><strong>Đội ngũ Tuyển dụng VTT Careers</strong></p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <button className="flex items-center gap-2 px-3 py-1.5 text-label-sm font-label-sm text-primary-container hover:bg-primary-container/10 rounded-lg transition-colors font-medium">
                      <RefreshCcw className="w-4 h-4" />
                      Làm mới nội dung
                    </button>
                    <button className="flex items-center gap-2 px-3 py-1.5 text-label-sm font-label-sm text-on-surface-variant hover:bg-surface-container rounded-lg transition-colors font-medium">
                      <Edit2 className="w-4 h-4" />
                      Chỉnh sửa thủ công
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-white/50 border-t border-glass-border flex items-center justify-end gap-4 shrink-0 rounded-b-xl">
            <button 
              className="px-6 py-2.5 font-label-md text-sm font-medium text-on-surface-variant hover:bg-surface-container rounded-lg transition-all duration-300"
              onClick={onClose}
            >
              Hủy bỏ
            </button>
            <button 
              onClick={handleSubmit}
              disabled={isSending}
              className="flex items-center gap-2 px-8 py-2.5 bg-primary-container text-white font-label-md text-sm font-bold rounded-lg shadow-[0_4px_12px_rgba(249,115,22,0.3)] hover:shadow-[0_6px_16px_rgba(249,115,22,0.4)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              {isSending ? 'Đang gửi...' : 'Gửi Lịch & Email'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
