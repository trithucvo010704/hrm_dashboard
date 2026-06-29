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
      <div className="flex-1 flex gap-6 overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar h-full min-h-0">
        {columns.map(status => (
          <KanbanColumn key={status} status={status} candidates={candidatesByStatus[status]} onSelectCandidate={onSelectCandidate} />
        ))}
      </div>
    </DragDropContext>
  );
}
