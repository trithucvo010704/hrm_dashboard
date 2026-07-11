import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { ApplicationListItemResponse, ApplicationStatusEnum } from '@/lib/types/application';
import { CandidateCard } from './CandidateCard';

interface KanbanColumnProps {
  status: ApplicationStatusEnum;
  candidates: ApplicationListItemResponse[];
  onSelectCandidate?: (candidate: ApplicationListItemResponse) => void;
}

export function KanbanColumn({ status, candidates, onSelectCandidate }: KanbanColumnProps) {
  const getStatusConfig = (status: ApplicationStatusEnum) => {
    switch (status) {
      case ApplicationStatusEnum.NEW:
        return { label: 'MỚI', color: 'bg-blue-500' };
      case ApplicationStatusEnum.IN_PROCESS:
        return { label: 'ĐANG XỬ LÝ', color: 'bg-primary-container' };
      case ApplicationStatusEnum.PASS:
        return { label: 'ĐẠT', color: 'bg-secondary' };
      case ApplicationStatusEnum.FAIL:
        return { label: 'KHÔNG ĐẠT', color: 'bg-error' };
      default:
        return { label: 'KHÁC', color: 'bg-slate-500' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className="flex h-full min-h-[360px] w-full flex-col overflow-hidden rounded-2xl border border-glass-border bg-[#F1F5F9]/50 md:min-h-[420px]">
      <div className="glass-header flex items-center justify-between p-4 sticky top-0 rounded-t-2xl border-b border-glass-border z-10 backdrop-blur-md bg-white/70">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${config.color}`}></span>
          <span className="font-bold text-sm tracking-wide text-on-surface uppercase">{config.label}</span>
        </div>
        <span className="bg-white px-2.5 py-0.5 rounded-full text-xs font-bold text-text-muted shadow-sm">
          {candidates.length}
        </span>
      </div>
      
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar transition-colors ${
              snapshot.isDraggingOver ? 'bg-primary-container/5 rounded-b-2xl' : ''
            }`}
          >
            {candidates.map((candidate, index) => (
              <CandidateCard 
                key={candidate.id} 
                index={index} 
                candidate={candidate} 
                onClick={() => onSelectCandidate && onSelectCandidate(candidate)}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
