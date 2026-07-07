'use client';

import React, { useState } from 'react';
import { ApplicationListItemResponse, ApplicationStatusEnum } from '@/lib/types/application';
import { ChevronDown } from 'lucide-react';

interface ApplicationAccordionProps {
  title: string;
  icon: string;
  candidates: ApplicationListItemResponse[];
  defaultOpen?: boolean;
  theme?: 'primary' | 'secondary' | 'success' | 'error';
  onSelectCandidate?: (candidate: ApplicationListItemResponse) => void;
}

const themeStyles = {
  primary: 'bg-primary-container/10 text-primary-container',
  secondary: 'bg-secondary-container/10 text-secondary',
  success: 'bg-[#6cf8bb]/10 text-secondary',
  error: 'bg-error-container text-error',
};

const getStatusBadge = (status: ApplicationStatusEnum) => {
  switch (status) {
    case ApplicationStatusEnum.NEW:
      return <span className="px-3 py-1 rounded-full bg-primary-container/10 text-primary font-label-sm text-[12px] uppercase tracking-wider">MỚI</span>;
    case ApplicationStatusEnum.IN_PROCESS:
      return <span className="px-3 py-1 rounded-full bg-secondary-container/10 text-secondary font-label-sm text-[12px] uppercase tracking-wider">ĐANG XỬ LÝ</span>;
    case ApplicationStatusEnum.PASS:
      return <span className="px-3 py-1 rounded-full bg-[#6cf8bb]/10 text-secondary font-label-sm text-[12px] uppercase tracking-wider">ĐẠT</span>;
    case ApplicationStatusEnum.FAIL:
      return <span className="px-3 py-1 rounded-full bg-error-container text-error font-label-sm text-[12px] uppercase tracking-wider">KHÔNG ĐẠT</span>;
    default:
      return null;
  }
};

export function ApplicationAccordion({ title, icon, candidates, defaultOpen = false, theme = 'primary', onSelectCandidate }: ApplicationAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden transition-all duration-300 border border-white/20">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 hover:bg-white/40 transition-colors"
      >
        <div className="flex items-center gap-6">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${themeStyles[theme]}`}>
            <span className="material-symbols-outlined">{icon}</span>
          </div>
          <div className="text-left">
            <h3 className="font-headline-md text-headline-md font-semibold">{title}</h3>
            <p className="text-label-sm text-text-muted mt-1">Còn lại {candidates.length} ứng viên</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3 overflow-hidden mr-4">
            {candidates.slice(0, 3).map((candidate) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img 
                key={candidate.id}
                className="inline-block h-8 w-8 rounded-full ring-2 ring-white object-cover" 
                src={candidate.candidateAvatar || 'https://ui-avatars.com/api/?name=' + candidate.candidateFullName} 
                alt={candidate.candidateFullName}
              />
            ))}
            {candidates.length > 3 && (
              <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-surface-container-low flex items-center justify-center text-xs font-medium text-text-muted">
                +{candidates.length - 3}
              </div>
            )}
          </div>
          <ChevronDown className={`w-6 h-6 text-text-muted transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>
      
      <div 
        className={`transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="px-6 pb-6 border-t border-glass-border pt-4">
          {candidates.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center opacity-40">
              <span className="material-symbols-outlined text-4xl mb-2 text-text-muted">inbox</span>
              <p className="text-body-md text-text-muted">Không có ứng viên nào trong giai đoạn này</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] table-fixed text-left">
                <thead>
                  <tr className="text-label-sm text-text-muted border-b border-glass-border">
                    <th className="w-[280px] pb-4 pr-4 font-semibold">HỌ TÊN</th>
                    <th className="w-[280px] pb-4 pr-4 font-semibold">EMAIL</th>
                    <th className="w-[160px] pb-4 pr-4 font-semibold">SỐ ĐIỆN THOẠI</th>
                    <th className="w-[160px] pb-4 pr-4 font-semibold">TRẠNG THÁI</th>
                    <th className="w-[96px] pb-4 text-right font-semibold">CV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {candidates.map(candidate => (
                    <tr key={candidate.id} className="hover:bg-white/20 transition-colors group">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            className="w-9 h-9 rounded-full object-cover" 
                            src={candidate.candidateAvatar || 'https://ui-avatars.com/api/?name=' + candidate.candidateFullName} 
                            alt={candidate.candidateFullName}
                          />
                          <span className="min-w-0 truncate font-label-md text-on-surface font-medium" title={candidate.candidateFullName}>
                            {candidate.candidateFullName}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-body-md text-text-muted">
                        <span className="block truncate" title={candidate.candidateEmail}>{candidate.candidateEmail}</span>
                      </td>
                      <td className="py-4 pr-4 text-body-md text-text-muted">
                        <span className="block truncate" title={candidate.candidatePhone || undefined}>{candidate.candidatePhone || '---'}</span>
                      </td>
                      <td className="py-4 pr-4">
                        {getStatusBadge(candidate.status)}
                      </td>
                      <td className="py-4 text-right">
                        <button 
                          onClick={() => onSelectCandidate && onSelectCandidate(candidate)}
                          className="text-primary-container hover:underline font-label-md text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Xem CV
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
