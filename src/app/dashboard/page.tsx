"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { StatCard } from '@/components/Stats/StatCard';
import { JobCard } from '@/components/Jobs/JobCard';
import { AIAgentActivity } from '@/components/Agents/AIAgentActivity';
import { AnalyticsChart } from '@/components/Stats/AnalyticsChart';
import { DashboardService } from '@/lib/services/dashboard.service';
import { CandidateFunnelStat, JobPosting } from '@/lib/types';
import { DashboardStatsResponse, MonthlyApplicationCount, TopJobResponse } from '@/lib/types/dashboard';

const aiAgents = [
  {
    id: 'agent-1',
    name: 'JD Writer',
    icon: 'edit_note',
    iconColor: 'tertiary',
    performance: 94,
    colorClass: 'primary-container',
  },
  {
    id: 'agent-2',
    name: 'Interview Scheduler',
    icon: 'event_available',
    iconColor: 'tertiary',
    performance: 88,
    colorClass: 'secondary',
  },
  {
    id: 'agent-3',
    name: 'Social RPA',
    icon: 'share',
    iconColor: 'tertiary',
    performance: 91,
    colorClass: 'tertiary-container',
  },
];

function buildFunnelStats(stats: DashboardStatsResponse | null): CandidateFunnelStat[] {
  const totalApplications = stats?.totalApplications ?? 0;
  const pending = stats?.pendingApplications ?? 0;
  const passed = stats?.passedApplications ?? 0;
  const failed = stats?.failedApplications ?? 0;
  const percent = (value: number) => totalApplications > 0 ? Math.min(100, Math.round((value / totalApplications) * 100)) : 0;

  return [
    {
      id: 'total',
      title: 'Tổng số ứng viên',
      value: totalApplications.toLocaleString('vi-VN'),
      trendValue: `${stats?.totalCandidates ?? 0} hồ sơ`,
      trendDirection: 'up',
      progressPercent: 100,
      colorClass: 'primary',
    },
    {
      id: 'pending',
      title: 'Đang xử lý',
      value: pending.toLocaleString('vi-VN'),
      progressPercent: percent(pending),
      colorClass: 'secondary',
    },
    {
      id: 'passed',
      title: 'Đạt',
      value: passed.toLocaleString('vi-VN'),
      progressPercent: percent(passed),
      colorClass: 'tertiary',
    },
    {
      id: 'failed',
      title: 'Không đạt',
      value: failed.toLocaleString('vi-VN'),
      progressPercent: percent(failed),
      colorClass: 'primary-container',
      isSuccessMetric: true,
    },
  ];
}

function buildChartData(data: MonthlyApplicationCount[]) {
  const max = Math.max(1, ...data.map((item) => item.count));
  return data.map((item, index) => ({
    label: `T${item.month}`,
    value: item.count,
    heightPercent: Math.max(8, Math.round((item.count / max) * 100)),
    isHighlight: index === data.length - 1,
  }));
}

function buildJobCards(jobs: TopJobResponse[]): JobPosting[] {
  return jobs.map((job) => ({
    id: job.jobId,
    title: job.title,
    type: `${job.applicationCount} ứng viên`,
    salaryRange: job.status,
    statusLabel: job.status,
    statusColor: job.status === 'ACTIVE' ? 'secondary' : 'primary',
    icon: 'work',
    iconColor: 'primary',
    extraCandidatesCount: Number(job.applicationCount),
  }));
}

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [chart, setChart] = useState<MonthlyApplicationCount[]>([]);
  const [topJobs, setTopJobs] = useState<TopJobResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        setLoading(true);
        setError(null);
        const [statsResponse, chartResponse, topJobsResponse] = await Promise.all([
          DashboardService.getStats(),
          DashboardService.getApplicationsByMonth(6),
          DashboardService.getTopJobs(5),
        ]);
        if (!mounted) return;
        setStats(statsResponse);
        setChart(chartResponse);
        setTopJobs(topJobsResponse);
      } catch (err) {
        console.error(err);
        if (mounted) setError('Không tải được dữ liệu dashboard. Vui lòng kiểm tra backend hoặc token đăng nhập.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const funnelStats = useMemo(() => buildFunnelStats(stats), [stats]);
  const chartData = useMemo(() => buildChartData(chart), [chart]);
  const jobCards = useMemo(() => buildJobCards(topJobs), [topJobs]);

  if (loading) {
    return <div className="p-8 text-text-muted">Đang tải dữ liệu dashboard...</div>;
  }

  if (error) {
    return <div className="p-8 text-error font-semibold">{error}</div>;
  }

  return (
    <>
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Phễu ứng viên</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {funnelStats.map((stat) => (
            <StatCard key={stat.id} {...stat} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <AnalyticsChart
          title="Xu hướng tuyển dụng"
          subtitle="Số lượng hồ sơ ứng tuyển theo tháng"
          data={chartData}
        />
        <AIAgentActivity agents={aiAgents} />
      </div>

      <section className="mt-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold">Tin tuyển dụng nổi bật</h3>
          <Link className="text-primary text-sm font-semibold tracking-wide flex items-center gap-1 hover:underline" href="/dashboard/jobs">
            Xem tất cả <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        {jobCards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobCards.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-glass-border bg-white/70 p-8 text-center text-text-muted">
            Chưa có dữ liệu ứng tuyển. Hãy publish job và nhận hồ sơ đầu tiên từ Public Portal.
          </div>
        )}
      </section>
    </>
  );
}
