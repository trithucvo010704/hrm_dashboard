import React from 'react';
import { GlassCard } from '@/components/UI/GlassCard';

interface ChartDataPoint {
  label: string;
  value: number;
  heightPercent: number;
  isHighlight?: boolean;
}

interface AnalyticsChartProps {
  data: ChartDataPoint[];
  title: string;
  subtitle: string;
}

export function AnalyticsChart({ data, title, subtitle }: AnalyticsChartProps) {
  return (
    <GlassCard className="lg:col-span-2 p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-bold">{title}</h3>
          <p className="text-text-muted text-xs font-medium">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1 text-xs font-medium font-bold bg-white border border-white/20 rounded-lg shadow-sm hover:bg-surface-container transition-colors">Ngày</button>
          <button className="px-3 py-1 text-xs font-medium font-bold bg-primary text-white rounded-lg shadow-md">Tháng</button>
        </div>
      </div>
      
      <div className="h-64 flex items-end gap-4 px-4">
        {data.map((point, idx) => (
          <div 
            key={idx} 
            className={`flex-1 rounded-t-lg transition-all duration-500 group relative ${
              point.isHighlight ? 'bg-primary-container' : 'bg-surface-container-high hover:bg-primary-fixed'
            }`}
            style={{ height: `${point.heightPercent}%` }}
          >
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-on-surface text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
              {point.label}: {point.value}
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-4 px-4 text-xs font-medium text-text-muted">
        {data.map((point, idx) => (
          <span key={idx}>{point.label}</span>
        ))}
      </div>
    </GlassCard>
  );
}
