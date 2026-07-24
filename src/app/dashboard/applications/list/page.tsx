'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ApplicationListItemResponse, ApplicationStatusEnum } from '@/lib/types/application';
import { ApplicationAccordion } from '@/components/Applications/ApplicationAccordion';
import { CandidateDrawer } from '@/components/Modal/CandidateDrawer';
import { ApplicationService } from '@/lib/services/application.service';

export default function ApplicationsListPage() {
  const [candidates, setCandidates] = useState<ApplicationListItemResponse[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<ApplicationListItemResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const deepLinkHandled = useRef(false);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApplicationService.getApplications({ page: 1, limit: 100 });
      setCandidates(response.content);
    } catch (err) {
      console.error(err);
      setError('Không tải được danh sách ứng viên. Hãy kiểm tra backend hoặc token đăng nhập.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  useEffect(() => {
    if (deepLinkHandled.current || candidates.length === 0 || typeof window === 'undefined') return;
    const applicationId = new URLSearchParams(window.location.search).get('applicationId');
    if (!applicationId) {
      deepLinkHandled.current = true;
      return;
    }
    const candidate = candidates.find((item) => item.id === applicationId);
    if (candidate) {
      setSelectedCandidate(candidate);
      deepLinkHandled.current = true;
    }
  }, [candidates]);

  const grouped = useMemo(() => ({
    newCandidates: candidates.filter(c => c.status === ApplicationStatusEnum.NEW),
    inProcessCandidates: candidates.filter(c => c.status === ApplicationStatusEnum.IN_PROCESS),
    passCandidates: candidates.filter(c => c.status === ApplicationStatusEnum.PASS),
    failCandidates: candidates.filter(c => c.status === ApplicationStatusEnum.FAIL),
  }), [candidates]);

  return (
    <section className="min-h-[calc(100vh-64px)] flex-1 bg-bg-public p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 className="mb-2 break-words font-headline-lg text-headline-lg text-on-background">Quy trình ứng tuyển - Dạng danh sách</h2>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-text-muted">
              <span className="material-symbols-outlined text-sm">business_center</span>
              <span className="text-label-sm">Tất cả vị trí</span>
            </div>
            <div className="flex items-center gap-2 text-text-muted">
              <span className="material-symbols-outlined text-sm">group</span>
              <span className="text-label-sm">Tổng cộng {candidates.length} ứng viên</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2 rounded-xl border border-glass-border bg-white/50 p-1 shadow-sm backdrop-blur-sm">
            <Link href="/dashboard/applications/kanban" className="px-4 py-2 rounded-lg text-text-muted hover:bg-white/50 transition-all text-sm font-medium">
              Bảng
            </Link>
            <Link href="/dashboard/applications/list" className="px-4 py-2 rounded-lg bg-white shadow-sm text-primary-container font-bold text-sm transition-all">
              Danh sách
            </Link>
          </div>
          <button onClick={loadApplications} className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-lg flex items-center gap-2 text-label-md text-on-surface-variant hover:bg-white transition-all border border-glass-border shadow-sm">
            <span className="material-symbols-outlined">refresh</span>
            Làm mới
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-text-muted">Đang tải ứng viên...</div>
      ) : error ? (
        <div className="p-8 text-error font-semibold">{error}</div>
      ) : candidates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-glass-border bg-white/70 p-12 text-center text-text-muted">
          Chưa có ứng viên. Hãy nộp thử hồ sơ từ Public Portal để kiểm tra luồng thật.
        </div>
      ) : (
        <div className="space-y-4">
          <ApplicationAccordion
            title="Ứng viên mới"
            icon="fiber_new"
            candidates={grouped.newCandidates}
            defaultOpen={true}
            theme="primary"
            onSelectCandidate={setSelectedCandidate}
          />
          <ApplicationAccordion
            title="Đang xử lý"
            icon="hourglass_top"
            candidates={grouped.inProcessCandidates}
            defaultOpen={true}
            theme="secondary"
            onSelectCandidate={setSelectedCandidate}
          />
          <ApplicationAccordion
            title="Đạt"
            icon="check_circle"
            candidates={grouped.passCandidates}
            defaultOpen={false}
            theme="success"
            onSelectCandidate={setSelectedCandidate}
          />
          <ApplicationAccordion
            title="Không đạt"
            icon="cancel"
            candidates={grouped.failCandidates}
            defaultOpen={false}
            theme="error"
            onSelectCandidate={setSelectedCandidate}
          />
        </div>
      )}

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
