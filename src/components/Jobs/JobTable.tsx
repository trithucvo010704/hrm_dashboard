import React from 'react';
import { JobListItem } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface JobTableProps {
  jobs: JobListItem[];
}

export function JobTable({ jobs }: JobTableProps) {
  const router = useRouter();
  
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low/50">
            <th className="px-6 py-4 font-semibold text-xs text-text-muted uppercase tracking-widest border-b border-glass-border">Tiêu đề</th>
            <th className="px-6 py-4 font-semibold text-xs text-text-muted uppercase tracking-widest border-b border-glass-border">Danh mục</th>
            <th className="px-6 py-4 font-semibold text-xs text-text-muted uppercase tracking-widest border-b border-glass-border">Trạng thái</th>
            <th className="px-6 py-4 font-semibold text-xs text-text-muted uppercase tracking-widest border-b border-glass-border text-center">Lượt ứng tuyển</th>
            <th className="px-6 py-4 font-semibold text-xs text-text-muted uppercase tracking-widest border-b border-glass-border text-center">Số vòng</th>
            <th className="px-6 py-4 font-semibold text-xs text-text-muted uppercase tracking-widest border-b border-glass-border text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-glass-border">
          {jobs.map((job) => (
            <tr 
              key={job.id} 
              onClick={() => router.push(`/dashboard/jobs/${job.id}`)}
              className="hover:bg-primary/5 transition-all duration-300 group cursor-pointer"
            >
              <td className="px-6 py-5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${job.iconBgColor} flex items-center justify-center ${job.iconTextColor} group-hover:scale-110 transition-transform`}>
                    <span className="material-symbols-outlined">{job.icon}</span>
                  </div>
                  <div>
                    <p className="text-[16px] text-on-surface font-bold">{job.title}</p>
                    <p className="text-text-muted font-medium text-xs">{job.department} • {job.location}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-5">
                <span className="font-semibold text-sm text-on-surface-variant">{job.category}</span>
              </td>
              <td className="px-6 py-5">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-${job.statusColor}/10 text-${job.statusColor} font-bold text-[11px] uppercase tracking-wider`}>
                  <span className={`w-1.5 h-1.5 rounded-full bg-${job.statusColor}`}></span>
                  {job.status}
                </span>
              </td>
              <td className="px-6 py-5 text-center">
                <p className="font-bold text-on-surface">{job.applications}</p>
                <p className={`text-[10px] font-bold text-${job.applicationTrendColor}`}>{job.applicationTrend}</p>
              </td>
              <td className="px-6 py-5 text-center">
                <span className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-surface-container-high font-bold text-tertiary">{job.rounds}</span>
              </td>
              <td className="px-6 py-5 text-right">
                <button className="w-8 h-8 rounded-full hover:bg-glass-border transition-colors">
                  <span className="material-symbols-outlined">more_vert</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
