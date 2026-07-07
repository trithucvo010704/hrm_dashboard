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
  const hasData = data.some((point) => point.value > 0);
  const maxValue = Math.max(1, ...data.map((point) => point.value));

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
      
      {hasData ? (
        <>
          <div className="grid h-64 grid-cols-[40px_1fr] gap-3">
            <div className="flex flex-col justify-between text-right text-[11px] font-semibold text-text-muted">
              <span>{maxValue}</span>
              <span>{Math.ceil(maxValue / 2)}</span>
              <span>0</span>
            </div>
            <div className="relative flex items-end gap-3 border-b border-l border-glass-border px-3">
              <div className="pointer-events-none absolute inset-x-3 top-0 border-t border-dashed border-glass-border" />
              <div className="pointer-events-none absolute inset-x-3 top-1/2 border-t border-dashed border-glass-border" />
              {data.map((point, idx) => (
                <div key={idx} className="group flex h-full flex-1 items-end justify-center">
                  <div
                    className={`relative w-full max-w-12 rounded-t-lg transition-all duration-500 ${
                      point.isHighlight ? 'bg-primary' : 'bg-surface-container-high hover:bg-primary-fixed'
                    }`}
                    style={{ height: `${point.heightPercent}%` }}
                    aria-label={`${point.label}: ${point.value} hồ sơ`}
                  >
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-on-surface px-2 py-1 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {point.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="ml-[52px] mt-4 flex justify-between px-3 text-xs font-medium text-text-muted">
            {data.map((point, idx) => (
              <span key={idx}>{point.label}</span>
            ))}
          </div>
        </>
      ) : (
        <div className="grid h-64 place-items-center rounded-xl border border-dashed border-glass-border bg-white/60 px-6 text-center text-sm font-semibold text-text-muted">
          Chưa có hồ sơ ứng tuyển trong khoảng thời gian này.
        </div>
      )}
    </GlassCard>
  );
}
