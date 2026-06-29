/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { GlassCard } from '@/components/UI/GlassCard';
import { JobPosting } from '@/lib/types';

interface JobCardProps {
  job: JobPosting;
}

export function JobCard({ job }: JobCardProps) {
  const isUrgent = job.statusColor === 'urgent';

  const baseCardClass = "p-4 group cursor-pointer transition-all duration-300 " + 
    (isUrgent 
      ? "relative border-primary/30 bg-gradient-to-br from-white/40 to-primary/5 hover:border-primary/50" 
      : "hover:border-primary/50");

  const statusLabelClass = isUrgent
    ? "px-2 py-1 rounded bg-primary text-white text-[10px] font-bold uppercase tracking-wider"
    : `px-2 py-1 rounded bg-${job.statusColor}/10 text-${job.statusColor} text-[10px] font-bold uppercase tracking-wider`;

  return (
    <GlassCard className={baseCardClass}>
      <div className="flex justify-between mb-4">
        <div className={`p-2 bg-${job.iconColor}/10 rounded-lg`}>
          <span className={`material-symbols-outlined text-${job.iconColor}`}>{job.icon}</span>
        </div>
        <span className={statusLabelClass}>{job.statusLabel}</span>
      </div>
      
      <h4 className="font-bold text-on-surface mb-1">{job.title}</h4>
      <p className="text-text-muted text-xs font-medium mb-4">
        {job.type} • {job.salaryRange}
      </p>
      
      {job.isAiSearching ? (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
          <span className="text-xs font-medium text-primary">AI đang tìm kiếm nguồn ứng viên...</span>
        </div>
      ) : (
        <div className="flex -space-x-2">
          {job.candidateAvatars?.map((avatar, idx) => (
            <div key={idx} className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-surface-container">
              <img className="w-full h-full object-cover" alt="Candidate avatar" src={avatar} />
            </div>
          ))}
          {job.extraCandidatesCount && (
            <div className="w-8 h-8 rounded-full border-2 border-white bg-surface-container flex items-center justify-center text-[10px] font-bold text-text-muted">
              +{job.extraCandidatesCount}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
