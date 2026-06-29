/* eslint-disable @next/next/no-img-element */
'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { PublicFooter } from '@/components/Layout/PublicFooter';
import { GlassCard } from '@/components/UI/GlassCard';
import { GoogleOAuthProvider, GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { AuthService } from '@/lib/services/auth.service';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'standard' | 'dev'>('standard');
  const [businesses, setBusinesses] = useState<{ id: string; companyName: string; email: string }[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tab === 'dev' && businesses.length === 0) {
      AuthService.getDevBusinesses()
        .then((data) => {
          if (data && data.length > 0) {
            setBusinesses(data);
            setSelectedBusiness(data[0].id);
          }
        })
        .catch((err) => {
          console.error("Failed to load dev businesses", err);
        });
    }
  }, [tab, businesses.length]);

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBusiness) return;
    
    setIsLoading(true);
    setError('');
    try {
      await AuthService.loginDev({ businessId: selectedBusiness });
      router.push('/dashboard');
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Dev Login failed');
    } finally {
      setIsLoading(false);
    }
  };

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
      <div className="bg-bg-public text-on-surface antialiased overflow-x-hidden min-h-screen">
        <PublicHeader />
        <main className="min-h-screen pt-[64px] flex flex-col md:flex-row bg-dashboard overflow-hidden">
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
              
              {/* Tabs */}
              <div className="flex border-b border-outline-variant mb-8">
                <button 
                  className={`flex-1 pb-4 text-sm font-semibold tracking-wide border-b-2 transition-all ${tab === 'standard' ? 'border-primary-container text-primary-container' : 'border-transparent text-text-muted hover:text-on-surface'}`}
                  onClick={() => setTab('standard')}
                >
                  Standard Login
                </button>
                <button 
                  className={`flex-1 pb-4 text-sm font-semibold tracking-wide border-b-2 transition-all ${tab === 'dev' ? 'border-primary-container text-primary-container' : 'border-transparent text-text-muted hover:text-on-surface'}`}
                  onClick={() => setTab('dev')}
                >
                  Dev Token Login
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded bg-error/10 text-error text-sm text-center">
                  {error}
                </div>
              )}
              
              {/* Standard Login Form */}
              {tab === 'standard' && (
                <div className="space-y-6">
                  <form className="space-y-4 block">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold tracking-wide text-on-surface-variant block">Email Address</label>
                      <input className="w-full h-12 px-4 rounded-lg login-input text-on-surface bg-white/50" placeholder="name@company.com" type="email" disabled />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-semibold tracking-wide text-on-surface-variant block">Password</label>
                      </div>
                      <input className="w-full h-12 px-4 rounded-lg login-input text-on-surface bg-white/50" placeholder="••••••••" type="password" disabled />
                    </div>
                    <button className="w-full h-12 bg-surface-variant text-text-muted text-sm font-semibold tracking-wide rounded-lg cursor-not-allowed mt-4" type="button" disabled>
                      Log In (Disabled)
                    </button>
                  </form>
                  
                  <div className="pt-6 border-t border-outline-variant flex flex-col items-center gap-4">
                    <p className="text-sm font-medium text-text-muted">Or continue with Google</p>
                    <div className="flex justify-center w-full">
                      {isLoading ? (
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                      ) : (
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={() => setError('Google Login Failed')}
                          useOneTap
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Dev Token Form */}
              {tab === 'dev' && (
                <form className="space-y-4 block" onSubmit={handleDevLogin}>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold tracking-wide text-on-surface-variant block">Select Dev Business</label>
                    <select 
                      className="w-full h-12 px-4 rounded-lg login-input text-on-surface font-mono text-sm"
                      value={selectedBusiness}
                      onChange={(e) => setSelectedBusiness(e.target.value)}
                      disabled={isLoading}
                    >
                      <option value="" disabled>Select a business to login</option>
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.companyName} ({b.email})
                        </option>
                      ))}
                    </select>
                    <p className="text-xs font-medium text-text-muted mt-2">Use this to bypass OAuth during development.</p>
                  </div>
                  <button 
                    className="w-full h-12 bg-primary-container text-white text-sm font-semibold tracking-wide rounded-lg shadow-lg hover:brightness-110 active:scale-95 transition-all duration-300 pulse-primary mt-4 disabled:opacity-50" 
                    type="submit"
                    disabled={isLoading || !selectedBusiness}
                  >
                    {isLoading ? 'Authenticating...' : 'Authenticate Token'}
                  </button>
                </form>
              )}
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
