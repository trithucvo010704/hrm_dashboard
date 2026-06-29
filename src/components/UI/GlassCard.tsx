import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <div className={`bg-white/70 backdrop-blur-md border border-white/20 shadow-lg rounded-xl ${className}`}>
      {children}
    </div>
  );
}
