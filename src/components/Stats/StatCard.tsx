import React from 'react';
import { GlassCard } from '@/components/UI/GlassCard';

interface StatCardProps {
  title: string;
  value: string | number;
  trendValue?: string;
  trendDirection?: 'up' | 'down';
  progressPercent: number;
  colorClass: string;
  isSuccessMetric?: boolean;
}

export function StatCard({ title, value, trendValue, trendDirection = 'up', progressPercent, colorClass, isSuccessMetric = false }: StatCardProps) {
  if (isSuccessMetric) {
    return (
      <div className="bg-primary-container text-white p-4 rounded-xl shadow-lg hover:translate-y-[-4px] transition-transform duration-300 relative overflow-hidden">
        <div className="flex justify-between items-start mb-2 relative z-10">
          <span className="text-white/80 text-sm font-semibold tracking-wide">{title}</span>
          <span className="material-symbols-outlined">emoji_events</span>
        </div>
        <div className="text-2xl font-bold relative z-10">{value}</div>
        <div className="mt-4 w-full bg-white/20 rounded-full h-1 relative z-10">
          <div className="bg-white h-1 rounded-full" style={{ width: `${progressPercent}%` }}></div>
        </div>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
      </div>
    );
  }

  return (
    <GlassCard className="p-4 hover:translate-y-[-4px] transition-transform duration-300">
      <div className="flex justify-between items-start mb-2">
        <span className="text-text-muted text-sm font-semibold tracking-wide">{title}</span>
        {trendValue && (
          <span className={`flex items-center text-label-sm font-bold text-${colorClass}`}>
            <span className="material-symbols-outlined text-[16px]">
              {trendDirection === 'up' ? 'trending_up' : 'trending_down'}
            </span>
            {trendValue}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-4 w-full bg-surface-container rounded-full h-1">
        <div className={`bg-${colorClass} h-1 rounded-full`} style={{ width: `${progressPercent}%` }}></div>
      </div>
    </GlassCard>
  );
}
