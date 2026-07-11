'use client';

import React, { useState, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { ApplicationListItemResponse, ApplicationStatusEnum } from '@/lib/types/application';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  initialCandidates: ApplicationListItemResponse[];
  onStatusChange?: (candidateId: string, newStatus: ApplicationStatusEnum) => void;
  onSelectCandidate?: (candidate: ApplicationListItemResponse) => void;
}

export function KanbanBoard({ initialCandidates, onStatusChange, onSelectCandidate }: KanbanBoardProps) {
  const [candidates, setCandidates] = useState<ApplicationListItemResponse[]>([]);
  // Use state to track if we're mounted to avoid hydration mismatch with dnd
  const [isMounted, setIsMounted] = useState(false);
  const [mobileStatus, setMobileStatus] = useState<ApplicationStatusEnum>(ApplicationStatusEnum.NEW);

  useEffect(() => {
    setIsMounted(true);
    setCandidates(initialCandidates);
  }, [initialCandidates]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    // Dropped outside a valid droppable
    if (!destination) return;

    // Dropped in the same spot
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as ApplicationStatusEnum;
    const oldStatus = source.droppableId as ApplicationStatusEnum;

    // Optimistically update the UI
    const updatedCandidates = candidates.map(c => {
      if (c.id === draggableId) {
        return { ...c, status: newStatus };
      }
      return c;
    });

    setCandidates(updatedCandidates);

    // Call callback to sync with backend if status actually changed
    if (newStatus !== oldStatus && onStatusChange) {
      onStatusChange(draggableId, newStatus);
    }
  };

  if (!isMounted) {
    return null; // Return null on server-side
  }

  // Group candidates by status
  const candidatesByStatus = {
    [ApplicationStatusEnum.NEW]: candidates.filter(c => c.status === ApplicationStatusEnum.NEW),
    [ApplicationStatusEnum.IN_PROCESS]: candidates.filter(c => c.status === ApplicationStatusEnum.IN_PROCESS),
    [ApplicationStatusEnum.PASS]: candidates.filter(c => c.status === ApplicationStatusEnum.PASS),
    [ApplicationStatusEnum.FAIL]: candidates.filter(c => c.status === ApplicationStatusEnum.FAIL),
  };

  const columns = [
    ApplicationStatusEnum.NEW,
    ApplicationStatusEnum.IN_PROCESS,
    ApplicationStatusEnum.PASS,
    ApplicationStatusEnum.FAIL,
  ];

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3">
        <div className="grid grid-cols-2 gap-2 md:hidden" role="tablist" aria-label="Lọc ứng viên theo trạng thái">
          {columns.map((status) => (
            <button key={status} type="button" role="tab" aria-selected={mobileStatus === status} onClick={() => setMobileStatus(status)} className={`min-h-11 rounded-xl px-3 text-xs font-bold ${mobileStatus === status ? 'bg-primary text-white' : 'border border-slate-200 bg-white text-slate-700'}`}>
              {status === ApplicationStatusEnum.NEW ? 'Mới' : status === ApplicationStatusEnum.IN_PROCESS ? 'Đang xử lý' : status === ApplicationStatusEnum.PASS ? 'Đạt' : 'Không đạt'} ({candidatesByStatus[status].length})
            </button>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden pb-4 md:grid-cols-2 md:overflow-y-auto xl:grid-cols-4">
        {columns.map(status => (
          <div key={status} className={`${mobileStatus === status ? 'block' : 'hidden'} min-h-0 md:block`}>
            <KanbanColumn status={status} candidates={candidatesByStatus[status]} onSelectCandidate={onSelectCandidate} />
          </div>
        ))}
        </div>
      </div>
    </DragDropContext>
  );
}
