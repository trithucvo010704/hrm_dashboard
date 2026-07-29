'use client';

import Link from 'next/link';
import { AlertTriangle, LockKeyhole, RefreshCw } from 'lucide-react';

interface AccessStateProps {
  kind: 'forbidden' | 'error';
  homeHref: string;
  message?: string;
  onRetry?: () => void;
}

export function AccessState({ kind, homeHref, message, onRetry }: AccessStateProps) {
  const forbidden = kind === 'forbidden';

  return (
    <div className="grid min-h-[calc(100vh-8rem)] place-items-center p-4">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/50">
        <div className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${
          forbidden ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
        }`}>
          {forbidden ? <LockKeyhole className="h-8 w-8" /> : <AlertTriangle className="h-8 w-8" />}
        </div>
        <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
          {forbidden ? '403 · Forbidden' : 'Không tải được quyền'}
        </p>
        <h1 className="mt-2 text-2xl font-black text-slate-950">
          {forbidden ? 'Bạn không có quyền mở trang này' : 'Không thể xác định quyền truy cập'}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
          {message || (forbidden
            ? 'Tài khoản vẫn đang đăng nhập, nhưng vai trò hiện tại không được phép sử dụng chức năng này.'
            : 'Vui lòng thử tải lại quyền. Nếu lỗi tiếp diễn, liên hệ quản trị viên hệ thống.')}
        </p>
        <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          <Link
            href={homeHref}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Về trang được phép
          </Link>
          {!forbidden && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white hover:bg-orange-700"
            >
              <RefreshCw className="h-4 w-4" />
              Thử lại
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
