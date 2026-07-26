/* eslint-disable @next/next/no-img-element */
'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { PublicFooter } from '@/components/Layout/PublicFooter';
import { GlassCard } from '@/components/UI/GlassCard';
import { GoogleOAuthProvider, GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { AuthService } from '@/lib/services/auth.service';
import { restoreAuthSession } from '@/lib/api';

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

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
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
    </GoogleOAuthProvider>
  );
}
