import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { ApplicationListItemResponse, ApplicationStatusEnum } from '@/lib/types/application';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

interface CandidateCardProps {
  candidate: ApplicationListItemResponse;
  index: number;
  onClick?: () => void;
}

export function CandidateCard({ candidate, index, onClick }: CandidateCardProps) {
  const displayRound = Math.min((candidate.currentRoundIndex ?? 0) + 1, candidate.totalRounds ?? 1);
  const isFinalStatus = candidate.status === ApplicationStatusEnum.PASS || candidate.status === ApplicationStatusEnum.FAIL;
  // Determine if it should have a colored left border based on status
  const getBorderClass = (status: ApplicationStatusEnum) => {
    switch (status) {
      case ApplicationStatusEnum.NEW:
        return 'border-blue-500';
      case ApplicationStatusEnum.IN_PROCESS:
        return 'border-primary-container';
      case ApplicationStatusEnum.PASS:
        return 'border-secondary';
      case ApplicationStatusEnum.FAIL:
        return 'border-error';
      default:
        return 'border-transparent';
    }
  };

  const getStatusString = (status: ApplicationStatusEnum) => {
    switch (status) {
      case ApplicationStatusEnum.NEW: return 'MỚI';
      case ApplicationStatusEnum.IN_PROCESS: return 'ĐANG XỬ LÝ';
      case ApplicationStatusEnum.PASS: return 'ĐẠT';
      case ApplicationStatusEnum.FAIL: return 'KHÔNG ĐẠT';
      default: return '';
    }
  };

  return (
    <Draggable draggableId={candidate.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`bg-white/80 backdrop-blur-md rounded-xl p-4 shadow-sm border border-white/20 transition-all duration-300 ${
            snapshot.isDragging ? 'shadow-xl scale-105 rotate-2 z-50 ring-2 ring-primary-container/50' : 'hover:shadow-md hover:-translate-y-1 hover:border-primary-container/30 border-l-4 ' + getBorderClass(candidate.status)
          }`}
          style={{ ...provided.draggableProps.style }}
        >
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-container/10 flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                className="w-full h-full object-cover rounded-xl" 
                alt={candidate.candidateFullName} 
                src={candidate.candidateAvatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(candidate.candidateFullName)} 
              />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-on-surface text-sm truncate" title={candidate.candidateFullName}>
                {candidate.candidateFullName}
              </h4>
              <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[12px]">history</span>
                {formatDistanceToNow(new Date(candidate.submittedAt), { addSuffix: true, locale: vi })}
              </p>
            </div>
          </div>
          
          <div className="space-y-1.5 border-t border-glass-border pt-3">
            <div className="flex items-center gap-2 text-xs text-text-muted truncate" title={candidate.candidateEmail}>
              <span className="material-symbols-outlined text-[14px]">mail</span>
              <span className="truncate">{candidate.candidateEmail}</span>
            </div>
            {candidate.candidatePhone && (
              <div className="flex items-center gap-2 text-xs text-text-muted truncate">
                <span className="material-symbols-outlined text-[14px]">call</span>
                {candidate.candidatePhone}
              </div>
            )}

            <div className="flex items-center justify-between mt-3 pt-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-primary-container/10 text-primary-container font-bold uppercase tracking-wider truncate max-w-[120px]">
                {isFinalStatus ? getStatusString(candidate.status) : `Vòng ${displayRound}/${candidate.totalRounds}`}
              </span>
              <div className="flex -space-x-2">
                {/* Mock interviewers or reviewers */}
                <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" title="Reviewer 1"></div>
                <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-300" title="Reviewer 2"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
