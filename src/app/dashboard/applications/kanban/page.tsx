'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { KanbanBoard } from '@/components/Applications/KanbanBoard';
import { ApplicationListItemResponse, ApplicationStatusEnum, RoundResult } from '@/lib/types/application';
import { CandidateDrawer } from '@/components/Modal/CandidateDrawer';
import { ApplicationService } from '@/lib/services/application.service';
import { JobService } from '@/lib/services/job.service';
import { JobListItemResponse } from '@/lib/types/job';

export default function ApplicationsKanbanPage() {
  const [candidates, setCandidates] = useState<ApplicationListItemResponse[]>([]);
  const [jobs, setJobs] = useState<JobListItemResponse[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<ApplicationListItemResponse | null>(null);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApplicationService.getApplications({
        page: 1,
        limit: 100,
        jobId: selectedJobId || undefined,
        status: statusFilter ? statusFilter as ApplicationStatusEnum : undefined,
      });
      setCandidates(response.content);
    } catch (err) {
      console.error(err);
      setError('Không tải được danh sách ứng viên. Hãy kiểm tra backend hoặc token đăng nhập.');
    } finally {
      setLoading(false);
    }
  }, [selectedJobId, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  useEffect(() => {
    JobService.getJobs(1, 100)
      .then((response) => setJobs(response.content))
      .catch((err) => console.error('Failed to load jobs for application filter', err));
  }, []);

  const filteredCandidates = useMemo(() => {
    const term = keyword.trim().toLowerCase();
    if (!term) return candidates;
    return candidates.filter((candidate) =>
      candidate.candidateFullName.toLowerCase().includes(term) ||
      candidate.candidateEmail.toLowerCase().includes(term) ||
      (candidate.jobTitle || '').toLowerCase().includes(term)
    );
  }, [candidates, keyword]);

  const handleStatusChange = async (candidateId: string, newStatus: ApplicationStatusEnum) => {
    if (newStatus !== ApplicationStatusEnum.PASS && newStatus !== ApplicationStatusEnum.FAIL) {
      setFeedback('Hãy mở hồ sơ để đánh giá PASS/FAIL theo đúng vòng tuyển dụng.');
      loadApplications();
      return;
    }

    try {
      await ApplicationService.evaluate(candidateId, {
        result: newStatus === ApplicationStatusEnum.PASS ? RoundResult.PASS : RoundResult.FAIL,
      });
      await loadApplications();
    } catch (err) {
      console.error(err);
      setFeedback('Không cập nhật được trạng thái ứng viên.');
      loadApplications();
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-64px)] flex-1 flex-col bg-bg-public p-3 sm:p-5 lg:p-8">
      <div className="flex flex-col gap-5 mb-6 shrink-0">
        {feedback && <div role="status" aria-live="polite" className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{feedback}</div>}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">Quy trình ứng tuyển</h2>
            <p className="text-text-muted font-body-md text-body-md">Quản lý ứng viên qua dữ liệu thật từ backend</p>
          </div>
          <div className="flex gap-2 bg-white/50 p-1 rounded-xl border border-glass-border backdrop-blur-sm shadow-sm">
            <Link href="/dashboard/applications/kanban" className="px-4 py-2 rounded-lg bg-white shadow-sm text-primary-container font-bold text-sm transition-all">
              Bảng
            </Link>
            <Link href="/dashboard/applications/list" className="px-4 py-2 rounded-lg text-text-muted hover:bg-white/50 transition-all text-sm font-medium">
              Danh sách
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-glass-border bg-white/70 p-3 shadow-sm backdrop-blur-md md:grid-cols-[minmax(0,1fr)_220px_180px_auto]">
          <input
            aria-label="Tìm ứng viên"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Tìm tên, email hoặc job..."
            className="h-11 rounded-xl border border-glass-border bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
          <select
            aria-label="Lọc theo công việc"
            value={selectedJobId}
            onChange={(event) => setSelectedJobId(event.target.value)}
            className="h-11 rounded-xl border border-glass-border bg-white px-3 text-sm font-semibold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Tất cả job</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 rounded-xl border border-glass-border bg-white px-3 text-sm font-semibold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Tất cả trạng thái</option>
            <option value={ApplicationStatusEnum.NEW}>Mới</option>
            <option value={ApplicationStatusEnum.IN_PROCESS}>Đang xử lý</option>
            <option value={ApplicationStatusEnum.PASS}>Đạt</option>
            <option value={ApplicationStatusEnum.FAIL}>Không đạt</option>
          </select>
          <button
            type="button"
            onClick={loadApplications}
            className="h-11 rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-md hover:bg-orange-600"
          >
            Làm mới
          </button>
        </div>
      </div>

      <div className="min-h-[420px] flex-1 overflow-hidden">
        {loading ? (
          <div className="p-8 text-text-muted">Đang tải ứng viên...</div>
        ) : error ? (
          <div className="p-8 text-error font-semibold">{error}</div>
        ) : filteredCandidates.length === 0 ? (
          <div className="h-full rounded-xl border border-dashed border-glass-border bg-white/70 flex items-center justify-center text-text-muted">
            Không có ứng viên khớp bộ lọc hiện tại.
          </div>
        ) : (
          <KanbanBoard
            initialCandidates={filteredCandidates}
            onStatusChange={handleStatusChange}
            onSelectCandidate={setSelectedCandidate}
          />
        )}
      </div>

      <CandidateDrawer
        isOpen={!!selectedCandidate}
        onClose={() => {
          setSelectedCandidate(null);
          loadApplications();
        }}
        candidate={selectedCandidate}
      />
    </section>
  );
}
