'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Link2,
  Mail,
  MapPin,
  Users,
} from 'lucide-react';
import AvailabilityExceptionsPanel from '@/components/Calendar/AvailabilityExceptionsPanel';
import { InterviewService } from '@/lib/services/interview.service';
import { ApiError } from '@/lib/api';
import type {
  GoogleCalendarConnectionStatus,
  InterviewCalendarItem,
  InterviewInvitation,
} from '@/lib/types/interview-calendar';

type CalendarView = 'day' | 'week';

const responseLabel: Record<string, string> = {
  PENDING: 'Chờ ứng viên',
  ACCEPTED: 'Đã xác nhận',
  DECLINED: 'Đã từ chối',
  CHANGE_REQUESTED: 'Đề nghị đổi lịch',
};

const interviewStatusLabel: Record<string, string> = {
  SCHEDULED: 'Đã lên lịch',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy',
};

function interviewStatusClass(status: string) {
  if (status === 'COMPLETED') return 'bg-emerald-100 text-emerald-800';
  if (status === 'CANCELLED') return 'bg-rose-100 text-rose-800';
  return 'bg-blue-100 text-blue-800';
}

function startOfDay(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function mondayOf(date: Date) {
  const value = startOfDay(date);
  const day = value.getDay() || 7;
  value.setDate(value.getDate() - day + 1);
  return value;
}

function addDays(date: Date, days: number) {
  const value = new Date(date);
  value.setDate(value.getDate() + days);
  return value;
}

function toLocalDateTime(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function dateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function InterviewCalendarPage() {
  const [view, setView] = useState<CalendarView>('week');
  const [anchorDate, setAnchorDate] = useState(() => startOfDay(new Date()));
  const [items, setItems] = useState<InterviewCalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState('');
  const [invitation, setInvitation] = useState<InterviewInvitation | null>(null);
  const [googleStatus, setGoogleStatus] = useState<GoogleCalendarConnectionStatus | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [showAvailability, setShowAvailability] = useState(false);

  const range = useMemo(() => {
    const from = view === 'week' ? mondayOf(anchorDate) : startOfDay(anchorDate);
    return { from, to: addDays(from, view === 'week' ? 7 : 1) };
  }, [anchorDate, view]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [calendarItems, connection] = await Promise.all([
        InterviewService.getRange(toLocalDateTime(range.from), toLocalDateTime(range.to)),
        InterviewService.getGoogleCalendarStatus(),
      ]);
      setItems(calendarItems);
      setGoogleStatus(connection);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Không tải được lịch phỏng vấn.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    let refreshTimer: number | undefined;
    const handleInterviewNotification = (event: Event) => {
      const notification = (event as CustomEvent<{ type?: string }>).detail;
      if (notification?.type !== 'INTERVIEW') return;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => void load(), 250);
    };

    window.addEventListener('sse-notification', handleInterviewNotification);
    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('sse-notification', handleInterviewNotification);
    };
  }, [load]);

  const groupedItems = useMemo(() => {
    const groups = new Map<string, InterviewCalendarItem[]>();
    items
      .slice()
      .sort((left, right) => new Date(left.scheduledAt).getTime() - new Date(right.scheduledAt).getTime())
      .forEach((item) => {
        const key = dateKey(new Date(item.scheduledAt));
        groups.set(key, [...(groups.get(key) ?? []), item]);
      });
    return Array.from(groups.entries());
  }, [items]);

  const sendInvitation = async (id: string) => {
    setSending(id);
    setError('');
    setInvitation(null);
    try {
      setInvitation(await InterviewService.invite(id));
      await load();
    } catch (reason) {
      setError(reason instanceof ApiError && reason.status === 409
        ? 'Không thể gửi thư mời vì trạng thái lịch đã thay đổi. Danh sách đã được tải lại để bạn kiểm tra.'
        : reason instanceof Error ? reason.message : 'Không xử lý được thư mời.');
      if (reason instanceof ApiError && reason.status === 409) {
        await load();
      }
    } finally {
      setSending('');
    }
  };

  const moveRange = (direction: -1 | 1) => {
    setAnchorDate((current) => addDays(current, direction * (view === 'week' ? 7 : 1)));
  };

  const connectGoogle = async () => {
    setConnecting(true);
    setError('');
    try {
      window.location.assign(await InterviewService.getGoogleCalendarAuthorizeUrl());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Không thể bắt đầu kết nối Google Calendar.');
      setConnecting(false);
    }
  };

  const rangeLabel = view === 'week'
    ? `${range.from.toLocaleDateString('vi-VN')} – ${addDays(range.to, -1).toLocaleDateString('vi-VN')}`
    : range.from.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Lịch phỏng vấn</h1>
          <p className="text-muted-foreground">Xem lịch theo ngày hoặc tuần, ứng viên, vòng và người tham gia.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={connectGoogle}
            disabled={connecting}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 font-medium disabled:opacity-70"
          >
            <Link2 size={17} />
            {connecting ? 'Đang chuyển hướng…' : googleStatus?.connected ? 'Kết nối lại Google' : 'Kết nối Google Calendar'}
          </button>
          <button
            type="button"
            onClick={() => setShowAvailability((current) => !current)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 font-medium"
          >
            <CalendarPlus size={17} />
            {showAvailability ? 'Ẩn lịch rảnh' : 'Quản lý lịch rảnh'}
          </button>
          <div className="inline-flex rounded-lg border bg-white p-1" aria-label="Chế độ xem lịch">
            {(['day', 'week'] as CalendarView[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={view === mode}
                onClick={() => setView(mode)}
                className={`min-h-9 rounded-md px-4 text-sm font-semibold ${view === mode ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
              >
                {mode === 'day' ? 'Ngày' : 'Tuần'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 font-semibold">
          <CalendarDays className="text-orange-600" />
          <span className="first-letter:uppercase">{rangeLabel}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{items.length} lịch</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={view === 'week' ? 'Tuần trước' : 'Ngày trước'} onClick={() => moveRange(-1)} className="grid min-h-11 min-w-11 place-items-center rounded-lg border">
            <ChevronLeft />
          </button>
          <button type="button" onClick={() => setAnchorDate(startOfDay(new Date()))} className="min-h-11 rounded-lg border px-4 font-medium">
            Hôm nay
          </button>
          <button type="button" aria-label={view === 'week' ? 'Tuần sau' : 'Ngày sau'} onClick={() => moveRange(1)} className="grid min-h-11 min-w-11 place-items-center rounded-lg border">
            <ChevronRight />
          </button>
        </div>
      </section>

      <div aria-live="polite" className="space-y-3">
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        {googleStatus?.lastError && <p className="rounded-xl bg-amber-50 p-4 text-amber-800">Google Calendar: {googleStatus.lastError}</p>}
        {invitation && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <strong>{invitation.simulated ? 'Đã tạo thư mời mô phỏng.' : 'Đã gửi thư mời.'}</strong>
            <span className="ml-2">Calendar: {invitation.calendarStatus}</span>
            {invitation.simulated && <span className="ml-2">Không gửi email và không hiển thị link phản hồi.</span>}
          </div>
        )}
      </div>

      {showAvailability && <AvailabilityExceptionsPanel onClose={() => setShowAvailability(false)} />}

      {loading ? (
        <div className="space-y-3" aria-label="Đang tải lịch">
          {[0, 1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          {view === 'week' ? 'Tuần này' : 'Ngày này'} chưa có lịch phỏng vấn.
        </div>
      ) : (
        <div className="space-y-7">
          {groupedItems.map(([key, dayItems]) => {
            const day = new Date(`${key}T00:00:00`);
            return (
              <section key={key} aria-labelledby={`day-${key}`} className="space-y-3">
                <div className="flex items-center gap-3">
                  <h2 id={`day-${key}`} className="text-sm font-black uppercase tracking-wide text-slate-700">
                    {day.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}
                  </h2>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
                {dayItems.map((item) => {
                  const date = new Date(item.scheduledAt);
                  return (
                    <article key={item.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 space-y-3">
                          <div>
                            <p className="text-sm font-semibold text-orange-700">{item.roundName}</p>
                            <h3 className="break-words text-lg font-bold">{item.candidateName} · {item.jobTitle}</h3>
                          </div>
                          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5"><Clock3 size={16} />{date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · {item.durationMinutes} phút</span>
                            {item.location && <span className="flex items-center gap-1.5"><MapPin size={16} />{item.location}</span>}
                            <span className="flex items-center gap-1.5"><Users size={16} />{item.participants.length > 0 ? item.participants.map((participant) => participant.fullName).join(', ') : 'Chưa có người phỏng vấn'}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:items-center">
                          <span className={`rounded-full px-3 py-2 text-sm font-semibold ${interviewStatusClass(item.status)}`}>
                            {interviewStatusLabel[item.status] || item.status}
                          </span>
                          <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium">
                            {responseLabel[item.candidateResponseStatus] || item.candidateResponseStatus}
                          </span>
                          {item.status === 'SCHEDULED' && (
                            <button
                              type="button"
                              disabled={sending === item.id}
                              onClick={() => void sendInvitation(item.id)}
                              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 font-semibold text-white disabled:opacity-50"
                            >
                              <Mail size={17} />
                              {sending === item.id
                                ? 'Đang xử lý…'
                                : item.candidateResponseStatus === 'PENDING' ? 'Gửi thư mời' : 'Gửi lại thư mời'}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
