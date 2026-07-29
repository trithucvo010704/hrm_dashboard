"use client";

import { useState } from 'react';
import { Menu, Search, Bell, Sparkles, Plus } from 'lucide-react';
import { Input } from '@/components/UI/input';
import { Button } from '@/components/UI/button';
import Link from 'next/link';
import { AISuggestionsModal } from '@/components/Modal/AISuggestionsModal';
import { useAuth } from '@/lib/contexts/AuthContext';

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const { canAccessHrm } = useAuth();

  return (
    <>
      <header className="min-h-16 border-b bg-background/80 backdrop-blur-md sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-4 lg:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl lg:hidden"
            onClick={onMenuClick}
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          {canAccessHrm && <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Tìm ứng viên hoặc công việc"
              placeholder="Search candidates, jobs..."
              className="w-[min(360px,45vw)] bg-muted/50 pl-9 rounded-xl border-none max-sm:hidden"
            />
          </div>}
          {!canAccessHrm && (
            <div>
              <p className="text-sm font-black text-slate-900">Platform AI Console</p>
              <p className="text-xs text-slate-500">Cấu hình AI toàn hệ thống</p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {canAccessHrm && <Button
            variant="outline" 
            className="rounded-full flex items-center gap-2 border-orange-500/30 text-orange-600 hover:bg-orange-500/10 px-3 sm:px-4"
            onClick={() => setIsAiModalOpen(true)}
            aria-label="Mở trợ lý AI Scan"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden font-semibold text-sm sm:inline">AI Scan</span>
          </Button>}
          {canAccessHrm && <Button variant="ghost" size="icon" className="rounded-full" aria-label="Mở thông báo">
            <Bell className="h-5 w-5 text-muted-foreground" />
          </Button>}
          {canAccessHrm && <Link href="/dashboard/jobs/create" aria-label="Tạo công việc mới">
            <Button aria-label="Tạo công việc mới" className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold px-3 sm:px-6 shadow-md hover:shadow-lg transition-all">
              <Plus className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">+ Create Job</span>
            </Button>
          </Link>}
        </div>
      </header>
      
      {canAccessHrm && <AISuggestionsModal
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
      />}
    </>
  );
}
