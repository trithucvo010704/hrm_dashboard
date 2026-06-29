import React from 'react';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  sortBy: string;
  onSortChange: (val: string) => void;
}

export function FilterBar({ searchQuery, onSearchChange, sortBy, onSortChange }: FilterBarProps) {
  return (
    <div className="p-6 border-b border-glass-border flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">search</span>
          <input 
            className="w-full pl-10 pr-4 py-2.5 bg-white/40 border border-glass-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-medium" 
            placeholder="Tìm tên vị trí, phòng ban..." 
            type="text" 
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-glass-border bg-white/40 font-semibold text-sm text-on-surface-variant hover:bg-white/60 transition-all active:scale-95">
          <span className="material-symbols-outlined text-[20px]">filter_list</span>
          Bộ lọc
        </button>
      </div>
      <div className="flex items-center gap-4">
        <p className="font-semibold text-sm text-text-muted">Sắp xếp theo:</p>
        <select 
          className="bg-white/40 border border-glass-border rounded-xl px-4 py-2 font-semibold text-sm outline-none focus:ring-2 focus:ring-primary/20"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="popular">Nhiều lượt apply</option>
        </select>
      </div>
    </div>
  );
}
