"use client";

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/UI/GlassCard';
import { JobTable } from '@/components/Jobs/JobTable';
import { FilterBar } from '@/components/Common/FilterBar';
import { JobService } from '@/lib/services/job.service';
import { JobListItem, JobStat } from '@/lib/types';
import { JobListItemResponse } from '@/lib/types/job';
import Link from 'next/link';

export default function JobListPage() {
  const [jobs, setJobs] = useState<JobListItem[]>([]);
  const [stats, setStats] = useState<JobStat[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        // Fetch real data from backend
        const [jobsData, statsData] = await Promise.all([
          JobService.getJobs(1, 100),
          JobService.getStats()
        ]);
        
        // Map backend response to UI JobListItem format
        const mappedJobs: JobListItem[] = jobsData.content.map((j: JobListItemResponse) => ({
          id: j.id,
          title: j.title,
          department: j.workTime || 'Toàn thời gian',
          location: j.location || 'Không xác định',
          category: j.categoryName || 'Chung',
          status: j.status === 'ACTIVE' ? 'Hoạt động' : j.status === 'INACTIVE' ? 'Bản nháp' : 'Đã đóng',
          statusColor: j.status === 'ACTIVE' ? 'primary' : j.status === 'INACTIVE' ? 'secondary' : 'error',
          applications: Number(j.applicationCount ?? 0),
          applicationTrend: j.applicationCount == null ? 'Chưa có dữ liệu' : `${j.applicationCount} hồ sơ`,
          applicationTrendColor: 'text-muted',
          rounds: j.roundCount || 1,
          icon: 'work',
          iconBgColor: 'bg-primary/10',
          iconTextColor: 'text-primary'
        }));

        const mappedStats: JobStat[] = [
          { label: 'Tổng số vị trí', value: statsData?.totalJobs?.toString() || '0', trend: '+2', trendIcon: 'trending_up', trendColor: 'text-primary' },
          { label: 'Vị trí đang mở', value: statsData?.activeJobs?.toString() || '0', trend: 'Tăng 15%', trendColor: 'text-secondary' },
          { label: 'Ứng viên mới', value: statsData?.totalNewApplications?.toString() || '0', badge: '+ Mới', badgeColor: 'bg-primary/20 text-primary' },
          { label: 'TG tuyển trung bình', value: `${statsData?.avgRecruitmentDays || 0} ngày`, trend: '-2 ngày', trendIcon: 'trending_down', trendColor: 'text-[#006c49]' }
        ];

        setJobs(mappedJobs);
        setStats(mappedStats);
      } catch (error) {
        console.error('Failed to load job list data', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Simple client-side filtering logic
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1440px] py-4 sm:py-6 lg:py-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <nav className="flex items-center gap-2 text-text-muted mb-2 font-medium text-xs">
            <span>Dashboard</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-primary font-bold">Jobs</span>
          </nav>
          <h2 className="text-3xl font-bold text-on-surface tracking-tight">Danh sách tin tuyển dụng</h2>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/jobs/create">
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary shadow-lg text-white font-bold text-sm hover:bg-orange-600 transition-all duration-300 active:scale-95">
              <span className="material-symbols-outlined">add</span>
              Tạo tin tuyển dụng
            </button>
          </Link>
          <button className="flex items-center gap-2 px-6 py-3 rounded-xl border border-glass-border bg-white/70 backdrop-blur-md shadow-lg text-on-surface font-semibold text-sm hover:bg-white transition-all duration-300 active:scale-95">
            <span className="material-symbols-outlined">file_download</span>
            Xuất dữ liệu
          </button>
        </div>
      </div>

      {/* Dashboard Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <GlassCard key={idx} className={`p-6 flex flex-col justify-between h-32 ${idx === 0 ? 'relative overflow-hidden' : ''}`}>
            {idx === 0 && (
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-50 bg-gradient-to-r from-transparent via-primary to-transparent -translate-y-full animate-[scan_3s_linear_infinite]" style={{ height: '2px' }}></div>
            )}
            <p className="text-text-muted font-semibold text-xs uppercase tracking-wider">{stat.label}</p>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold text-on-surface">{loading ? '...' : stat.value}</span>
              {stat.badge ? (
                <span className={`${stat.badgeColor} text-[10px] px-2 py-1 rounded-full uppercase font-bold`}>{stat.badge}</span>
              ) : (
                <span className={`${stat.trendColor} font-bold text-sm flex items-center`}>
                  {stat.trend} {stat.trendIcon && <span className="material-symbols-outlined ml-1 text-[16px]">{stat.trendIcon}</span>}
                </span>
              )}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Toolbar, Filter & Data Table */}
      <GlassCard className="overflow-hidden">
        <FilterBar 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
        {loading ? (
          <div className="p-12 text-center text-text-muted">Đang tải dữ liệu...</div>
        ) : (
          <JobTable jobs={filteredJobs} />
        )}
        
        {/* Pagination */}
        <div className="p-6 border-t border-glass-border flex items-center justify-between">
          <p className="font-semibold text-sm text-text-muted">
            Hiển thị 1 - {filteredJobs.length} trên {jobs.length} kết quả
          </p>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 rounded-xl border border-glass-border flex items-center justify-center text-text-muted hover:bg-white hover:text-primary transition-all active:scale-95">
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <button className="w-10 h-10 rounded-xl bg-primary text-white font-bold shadow-md active:scale-95">1</button>
            <button className="w-10 h-10 rounded-xl border border-glass-border flex items-center justify-center text-text-muted hover:bg-white hover:text-primary transition-all active:scale-95">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Floating AI Prompt Action - HIDDEN FOR PHASE 2 */}
      {/* <button className="fixed bottom-10 right-10 w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300 z-50 group">
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
        <span className="absolute right-16 bg-on-surface text-white px-4 py-2 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">Hỏi AI về tin tuyển dụng</span>
      </button> */}
    </div>
  );
}
