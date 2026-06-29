/* eslint-disable @next/next/no-img-element */
'use client';
import React, { useState } from 'react';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { PublicFooter } from '@/components/Layout/PublicFooter';
import { GlassCard } from '@/components/UI/GlassCard';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Mock API call
    setTimeout(() => {
      console.log('Password reset link sent to:', email);
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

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
              <h1 className="text-3xl font-bold tracking-tight text-on-surface mb-2">Forgot Password?</h1>
              <p className="text-base text-text-muted">Enter your email address and we&apos;ll send you a link to reset your password.</p>
            </div>
            
            {!isSuccess ? (
              <form className="space-y-6 block" onSubmit={handleSubmit}>
                <div className="space-y-2 relative group">
                  <label className="text-sm font-semibold tracking-wide text-on-surface-variant block">Email Address</label>
                  <div className="relative">
                    <input 
                      className="w-full h-12 px-4 pl-12 rounded-lg login-input text-on-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300" 
                      placeholder="name@company.com" 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isSubmitting}
                    />
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">mail</span>
                  </div>
                </div>
                
                <button 
                  className={`w-full h-12 bg-primary-container text-white text-sm font-semibold tracking-wide rounded-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group overflow-hidden relative ${isSubmitting ? 'opacity-80 cursor-wait' : 'hover:brightness-110 active:scale-95 pulse-primary'}`} 
                  type="submit"
                  disabled={isSubmitting}
                >
                  <span className="relative z-10">{isSubmitting ? 'Sending...' : 'Send Reset Link'}</span>
                  {!isSubmitting && <span className="material-symbols-outlined relative z-10 transition-transform group-hover:translate-x-1">arrow_forward</span>}
                </button>
              </form>
            ) : (
              <div className="text-center animate-in zoom-in-95 duration-500">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 text-green-600 mb-4">
                  <span className="material-symbols-outlined text-[32px]">check_circle</span>
                </div>
                <h3 className="text-xl font-bold text-on-surface mb-2">Check your email</h3>
                <p className="text-sm text-text-muted mb-6">We&apos;ve sent a password reset link to <br/> <span className="font-semibold text-on-surface">{email}</span></p>
              </div>
            )}
            
            <div className="mt-8 flex justify-center">
              <Link className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-primary-container hover:text-primary transition-colors duration-300 group" href="/login">
                <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-1">arrow_back</span>
                Back to Login
              </Link>
            </div>
          </GlassCard>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
