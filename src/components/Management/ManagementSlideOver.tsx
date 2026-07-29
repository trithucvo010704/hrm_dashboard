'use client';

import type { ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/UI/dialog';

interface ManagementSlideOverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}

const WIDTHS = {
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

export function ManagementSlideOver({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
}: ManagementSlideOverProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`left-auto right-0 top-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-l border-slate-200 bg-white p-0 shadow-2xl ${WIDTHS[size]} data-open:slide-in-from-right-8 data-closed:slide-out-to-right-8`}
      >
        <DialogHeader className="shrink-0 border-b border-slate-200 px-5 py-5 pr-14 sm:px-6">
          <DialogTitle className="text-xl font-black text-slate-950">{title}</DialogTitle>
          <DialogDescription className="leading-6">{description}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>
        {footer && (
          <footer className="shrink-0 border-t border-slate-200 bg-slate-50/90 p-4 backdrop-blur sm:px-6">
            {footer}
          </footer>
        )}
      </DialogContent>
    </Dialog>
  );
}
