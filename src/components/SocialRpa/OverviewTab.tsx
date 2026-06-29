"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Bot, CheckCircle, RefreshCw, ServerCog, ShieldCheck } from "lucide-react";
import { SocialService } from "@/lib/services/social.service";
import { SocialInteraction } from "@/lib/types/social";

type WorkerHealth = {
  status?: string | number;
  service?: string;
  uptime?: number;
  message?: string;
};

type WorkerProfileStatus = {
  hasCookies?: boolean;
  userDataDir?: string;
  lastChecked?: string;
};

type OverviewState = {
  interactions: SocialInteraction[];
  workerHealth: WorkerHealth | null;
  workerProfile: WorkerProfileStatus | null;
};

const workerBaseUrl = process.env.NEXT_PUBLIC_WORKER_URL || "http://localhost:3000";

function getReplyCount(interactions: SocialInteraction[]) {
  return interactions.filter((item) => Boolean(item.aiReply || item.aiResponse)).length;
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "slate",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  hint: string;
  tone?: "green" | "orange" | "slate";
}) {
  const toneClass = {
    green: "text-emerald-600 bg-emerald-50",
    orange: "text-[#f97316] bg-orange-50",
    slate: "text-slate-600 bg-slate-100",
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white/85 p-5 shadow-sm">
      <div className={`mb-4 grid h-10 w-10 place-items-center rounded-lg ${toneClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="mt-2 flex min-h-10 items-end gap-2">
        <h3 className="text-3xl font-black text-slate-800">{value}</h3>
      </div>
      <p className="mt-2 text-xs font-medium text-slate-500">{hint}</p>
    </div>
  );
}

export default function OverviewTab() {
  const [state, setState] = useState<OverviewState>({
    interactions: [],
    workerHealth: null,
    workerProfile: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [interactionsResult, healthResult, profileResult] = await Promise.allSettled([
      SocialService.getInteractions({ size: 200 }),
      fetch(`${workerBaseUrl}/health`).then((response) => response.json() as Promise<WorkerHealth>),
      fetch(`${workerBaseUrl}/worker-profile-status`).then((response) => response.json() as Promise<WorkerProfileStatus>),
    ]);

    const nextInteractions = interactionsResult.status === "fulfilled" ? interactionsResult.value : [];
    const nextHealth = healthResult.status === "fulfilled" ? healthResult.value : null;
    const nextProfile = profileResult.status === "fulfilled" ? profileResult.value : null;

    if (interactionsResult.status === "rejected") {
      setError(interactionsResult.reason instanceof Error ? interactionsResult.reason.message : "Không tải được tương tác social.");
    }

    setState({
      interactions: nextInteractions,
      workerHealth: nextHealth,
      workerProfile: nextProfile,
    });
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const derived = useMemo(() => {
    const uniqueJobs = new Set(
      state.interactions
        .map((item) => item.jobPostId || item.jobTitle)
        .filter(Boolean)
    );
    const replies = getReplyCount(state.interactions);
    const webQa = state.interactions.filter((item) => item.source === "WEB_QA").length;
    const workerOnline =
      state.workerHealth?.status === 1 ||
      state.workerHealth?.status === "1" ||
      state.workerHealth?.status === "ok" ||
      state.workerHealth?.status === "UP";

    return {
      uniqueJobs: uniqueJobs.size,
      replies,
      webQa,
      workerOnline,
      profileReady: Boolean(state.workerProfile?.hasCookies),
    };
  }, [state]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/85 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-800">Realtime Social/Worker status</p>
          <p className="mt-1 text-sm text-slate-500">Dữ liệu lấy từ backend SocialMonitor và worker local.</p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-bold text-slate-600 transition hover:border-[#f97316] hover:text-[#f97316] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Làm mới
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={Activity}
          label="Job có tương tác"
          value={String(derived.uniqueJobs)}
          hint={`${state.interactions.length} tương tác đã ghi nhận`}
          tone="orange"
        />
        <StatCard
          icon={CheckCircle}
          label="AI đã trả lời"
          value={String(derived.replies)}
          hint="Comment/inbox có aiReply"
          tone="green"
        />
        <StatCard
          icon={Bot}
          label="Web Q&A"
          value={String(derived.webQa)}
          hint="Nguồn từ Public Portal"
          tone="slate"
        />
        <StatCard
          icon={ServerCog}
          label="Worker"
          value={derived.workerOnline ? "Online" : "Offline"}
          hint={state.workerHealth?.message ?? state.workerHealth?.service ?? "http://localhost:3000"}
          tone={derived.workerOnline ? "green" : "orange"}
        />
        <StatCard
          icon={ShieldCheck}
          label="Profile RPA"
          value={derived.profileReady ? "Ready" : "No cookies"}
          hint={derived.profileReady ? "Facebook session sẵn sàng" : "Cần chạy setup-profile"}
          tone={derived.profileReady ? "green" : "orange"}
        />
      </div>
    </div>
  );
}
