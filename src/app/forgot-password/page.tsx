/* eslint-disable @next/next/no-img-element */
'use client';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { PublicFooter } from '@/components/Layout/PublicFooter';
import { GlassCard } from '@/components/UI/GlassCard';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  return (
    <div className="bg-bg-public text-on-surface antialiased overflow-x-hidden min-h-screen">
      <PublicHeader />
      <main className="min-h-screen pt-[64px] flex flex-col items-center justify-center bg-dashboard overflow-hidden relative">
        {/* Full Background Image */}
        <div className="absolute inset-0 z-0">
          <img alt="Background" className="w-full h-full object-cover object-center opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCsrAaashbzzwHjIfZnBUhJGkM-WO3SJAQVOpF5X0hCEGz75uOB4MkQMtWeRUlsM1c_fEZ0OsZSvDsv3KhNsJYKHFpqN2kj9W1sfAdDxET4bc3dYYPVYkTHX6EIBzkRuc9w445spdJEUQXfTHS2iq3EEW2lLfLReGeyKLi2D1KDGGd9C0xhd6v0aGDj2_7ZbtLawbCXiCmCXV7-2t5epG5vgixf-FMjiRkWOuwGqqWCB2M7Hx5IsI_OqPHNEQ-8rYtxlSEE-ZGArlLE" />
          <div className="absolute inset-0 bg-gradient-to-t from-dashboard via-transparent to-transparent opacity-60"></div>
        </div>

        {/* Center: Form */}
        <section className="w-full max-w-[480px] flex items-center justify-center p-4 relative z-10">
          <GlassCard className="w-full max-w-[480px] p-8 relative overflow-hidden">
            {/* AI Scan Effect Overlay for Atmosphere */}
            <div className="ai-scan-line opacity-20"></div>
            
            <div className="mb-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-container mb-4 text-white shadow-lg">
                <span className="material-symbols-outlined text-[32px]">lock_reset</span>
              </div>
              <h1 className="mb-2 text-3xl font-bold tracking-tight text-on-surface">Khôi phục mật khẩu</h1>
              <p className="text-base text-text-muted">Tính năng gửi email đặt lại mật khẩu chưa khả dụng.</p>
            </div>
            
            <div role="status" className="rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-sm leading-6 text-amber-950">
              Hệ thống hiện chưa có API khôi phục mật khẩu, vì vậy Dashboard không nhận email và không báo đã gửi thư.
              Vui lòng liên hệ quản trị viên doanh nghiệp để được hỗ trợ tài khoản.
            </div>
            
            <div className="mt-8 flex justify-center">
              <Link className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-primary-container hover:text-primary transition-colors duration-300 group" href="/login">
                <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-1">arrow_back</span>
                Quay lại đăng nhập
              </Link>
            </div>
          </GlassCard>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
