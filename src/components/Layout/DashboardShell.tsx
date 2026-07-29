"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/Layout/Header";
import { Sidebar } from "@/components/Layout/Sidebar";
import { SSENotifier } from "@/components/Common/SSENotifier";
import { useAuth } from "@/lib/contexts/AuthContext";
import { AccessState } from "@/components/Common/AccessState";
import { canAccessDashboardPath, getPrincipalHome } from "@/lib/access-control";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname() || "/dashboard";
  const { user, loading, error, isPlatformOnly, canAccessHrm, refreshUser } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }
    if (!loading && user && isPlatformOnly && pathname === "/dashboard") {
      router.replace("/dashboard/management/ai");
    }
  }, [isPlatformOnly, loading, pathname, router, user]);

  if (loading || !user) {
    return <div className="min-h-screen bg-[#f8f9ff]" />;
  }

  if (error) {
    return (
      <AccessState
        kind="error"
        homeHref="/login"
        message={error}
        onRetry={() => void refreshUser()}
      />
    );
  }

  if (isPlatformOnly && pathname === "/dashboard") {
    return <div className="min-h-screen bg-[#f8f9ff]" />;
  }

  if (!canAccessDashboardPath(user, pathname)) {
    return <AccessState kind="forbidden" homeHref={getPrincipalHome(user)} />;
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#e6eeff] via-[#f8f9ff] to-[#ffdbca]/20">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm"
          />
          <div className="absolute left-0 top-0 h-full w-[min(320px,calc(100vw-32px))] bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b px-5">
              <span className="text-xl font-black text-orange-500">VTT Careers</span>
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMobileOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-x-hidden p-3 sm:p-4 lg:p-6">
          {children}
        </main>
      </div>
      {canAccessHrm && <SSENotifier />}
    </div>
  );
}
