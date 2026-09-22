/* eslint-disable @next/next/no-img-element */
'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { PublicFooter } from '@/components/Layout/PublicFooter';
import { GlassCard } from '@/components/UI/GlassCard';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { AuthService } from '@/lib/services/auth.service';
import { restoreAuthSession } from '@/lib/api';

import { setAuthData } from '@/lib/auth';

const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim();

export default function LoginPage() {
  const router = useRouter();
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    void restoreAuthSession().then((authenticated) => {
      if (!active) return;
      if (authenticated) {
        router.replace('/dashboard');
        return;
      }
      setIsCheckingSession(false);
    });

    return () => {
      active = false;
    };
  }, [router]);

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;
    
    setIsLoading(true);
    setError('');
    try {
      await AuthService.loginGoogle({ idToken: credentialResponse.credential });
      router.push('/dashboard');
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Google Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setIsLoading(true);
    setError('');
    try {
      const demoToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0cml0aHVjdm8xMjM0NUBnbWFpbC5jb20iLCJpYXQiOjE3OTAwNjQwNTIsImV4cCI6MTgyMTYwMDA1MiwiaWQiOiIzNzQwMzdkYi04NTQ5LTQ2NWMtYmNjZi02YWJlMDFiMzk2ODkiLCJidXNpbmVzc0lkIjoiMzc0MDM3ZGItODU0OS00NjVjLWJjY2YtNmFiZTAxYjM5Njg5IiwibWVtYmVySWQiOiIyMWJkZWYyYi0wYTY4LTQ5YjYtOTg3Zi0xOTE5MGVlODgxYWYiLCJwcmluY2lwYWxUeXBlIjoiVEVOQU5UIiwicHJpbmNpcGFsSWQiOiIyMWJkZWYyYi0wYTY4LTQ5YjYtOTg3Zi0xOTE5MGVlODgxYWYiLCJlbWFpbCI6InRyaXRodWN2bzEyMzQ1QGdtYWlsLmNvbSIsInNpZCI6ImRlbW8tc2Vzc2lvbi00ODZjZTM0ZS0yNzdlLTQ1MjktOTY2NS04MDYwYTVmYWY3MTAifQ.MX0hznjWWTnj2i5QisBI6FnLw1fXDdzYw2mxE7GeC2U";
      const demoUser = {
        id: "21bdef2b-0a68-49b6-987f-19190ee881af",
        email: "trithucvo12345@gmail.com",
        companyName: "N2_Võ Trí Thức",
        avatarUrl: "https://lh3.googleusercontent.com/a/ACg8ocLVBxDT_8cei7ww5XX-4MzXI0IuaHEZnuoVUpR_biLorjC5Qw=s96-c",
        principalType: "TENANT",
        businessId: "374037db-8549-465c-bccf-6abe01b39689",
        memberId: "21bdef2b-0a68-49b6-987f-19190ee881af",
        roles: ["ADMIN"]
      };
      setAuthData(demoToken, JSON.stringify(demoUser), demoToken);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Demo login failed');
      setIsLoading(false);
    }
  };

  return (
      <div className="flex min-h-screen flex-col overflow-x-hidden bg-bg-public text-on-surface antialiased">
        <PublicHeader />
        <main className="flex flex-1 flex-col overflow-hidden bg-dashboard pt-[64px] md:flex-row">
          {/* Left Side: Login Form */}
          <section className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-10 relative z-10">
            <GlassCard className="w-full max-w-[480px] p-8 relative overflow-hidden">
              <div className="ai-scan-line"></div>
              
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-container mb-4 text-white shadow-lg">
                  <span className="material-symbols-outlined text-[32px]">rocket_launch</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-on-surface mb-2">Welcome Back</h1>
                <p className="text-base text-text-muted">Enter your credentials to access your career cockpit.</p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded bg-error/10 text-error text-sm text-center">
                  {error}
                </div>
              )}
              
              <div className="space-y-6">
                <div className="pt-2 flex flex-col items-center gap-4">
                  <p className="text-sm font-medium text-text-muted">Continue with your company Google account</p>
                  <div className="flex justify-center w-full">
                    {isCheckingSession || isLoading ? (
                      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                    ) : GOOGLE_CLIENT_ID ? (
                      <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError('Google Login Failed')}
                      />
                    ) : (
                      <div className="rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
                        Google OAuth client ID is not configured.
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative my-2 flex w-full items-center justify-center">
                  <div className="w-full border-t border-slate-200"></div>
                  <span className="absolute bg-white/90 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    hoặc
                  </span>
                </div>

                <div className="w-full flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    disabled={isLoading || isCheckingSession}
                    className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/35 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                  >
                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"></div>
                    <span className="material-symbols-outlined text-[20px] transition-transform group-hover:rotate-12">
                      rocket_launch
                    </span>
                    <span>Khám phá Trực tiếp Demo (1-Click Recruiter)</span>
                  </button>
                  <p className="text-center text-xs text-text-muted">
                    Trải nghiệm ngay lập tức bảng Kanban 14 ứng viên, 5 tin tuyển dụng & tính năng AI JD Writer
                  </p>
                </div>
              </div>
            </GlassCard>
          </section>
          
          {/* Right Side: AI Illustration */}
          <section className="hidden md:block md:w-1/2 relative bg-dashboard overflow-hidden">
            <img alt="VTT Careers AI Agent Illustration" className="absolute inset-0 w-full h-full object-cover object-center opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCsrAaashbzzwHjIfZnBUhJGkM-WO3SJAQVOpF5X0hCEGz75uOB4MkQMtWeRUlsM1c_fEZ0OsZSvDsv3KhNsJYKHFpqN2kj9W1sfAdDxET4bc3dYYPVYkTHX6EIBzkRuc9w445spdJEUQXfTHS2iq3EEW2lLfLReGeyKLi2D1KDGGd9C0xhd6v0aGDj2_7ZbtLawbCXiCmCXV7-2t5epG5vgixf-FMjiRkWOuwGqqWCB2M7Hx5IsI_OqPHNEQ-8rYtxlSEE-ZGArlLE" />
            <div className="absolute inset-0 bg-gradient-to-r from-dashboard via-transparent to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-dashboard via-transparent to-transparent opacity-60"></div>
            
            <GlassCard className="absolute bottom-12 right-12 p-6 max-w-xs animate-bounce">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-3 h-3 rounded-full bg-secondary animate-pulse"></div>
                <span className="text-sm font-semibold tracking-wide text-secondary">AI Core Active</span>
              </div>
              <p className="text-base text-on-surface">Experience career precision driven by our advanced neural matching engine.</p>
            </GlassCard>
          </section>
        </main>
        <PublicFooter />
      </div>
  );
}
