import React from 'react';
import { GlassCard } from '@/components/UI/GlassCard';

interface AIAgentStat {
  id: string;
  name: string;
  icon: string;
  iconColor: string;
  performance: number;
  colorClass: string;
}

interface AIAgentActivityProps {
  agents: AIAgentStat[];
}

export function AIAgentActivity({ agents }: AIAgentActivityProps) {
  return (
    <GlassCard className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-2xl font-bold">Trợ lý AI</h3>
        <span className="material-symbols-outlined text-primary animate-pulse">bolt</span>
      </div>
      
      <div className="space-y-8">
        {agents.map((agent) => (
          <div key={agent.id} className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className={`material-symbols-outlined text-${agent.iconColor}`}>{agent.icon}</span>
                <span className="text-sm font-semibold tracking-wide">{agent.name}</span>
              </div>
              <span className="text-xs font-medium font-bold text-secondary">{agent.performance}% Hiệu suất</span>
            </div>
            <div className="w-full bg-surface-container rounded-full h-3 overflow-hidden relative">
               {/* Laser scan effect simplified to CSS or just a normal progress bar */}
              <div 
                className={`bg-${agent.colorClass} h-3 rounded-full`} 
                style={{ width: `${agent.performance}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 pt-8 border-t border-white/20">
        <button className="w-full py-3 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all duration-300">
          <span className="material-symbols-outlined">add_circle</span>
          Triển khai Trợ lý mới
        </button>
      </div>
    </GlassCard>
  );
}
