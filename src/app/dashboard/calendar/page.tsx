'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Link2, Mail, MapPin, Users } from 'lucide-react';
import { InterviewService } from '@/lib/services/interview.service';
import type { GoogleCalendarConnectionStatus, InterviewCalendarItem, InterviewInvitation } from '@/lib/types/interview-calendar';

const responseLabel: Record<string, string> = { PENDING: 'Chờ ứng viên', CONFIRMED: 'Đã xác nhận', DECLINED: 'Đã từ chối', CHANGE_REQUESTED: 'Đề nghị đổi lịch' };

function mondayOf(date: Date) {
  const value = new Date(date);
  const day = value.getDay() || 7;
  value.setDate(value.getDate() - day + 1);
  value.setHours(0, 0, 0, 0);
  return value;
}

export default function InterviewCalendarPage() {
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [items, setItems] = useState<InterviewCalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState('');
  const [invitation, setInvitation] = useState<InterviewInvitation | null>(null);
  const [googleStatus, setGoogleStatus] = useState<GoogleCalendarConnectionStatus | null>(null);
  const [connecting, setConnecting] = useState(false);
  const weekEnd = useMemo(() => { const date = new Date(weekStart); date.setDate(date.getDate() + 7); return date; }, [weekStart]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [calendarItems, connection] = await Promise.all([
        InterviewService.getRange(weekStart.toISOString().slice(0, 19), weekEnd.toISOString().slice(0, 19)),
        InterviewService.getGoogleCalendarStatus(),
      ]);
      setItems(calendarItems); setGoogleStatus(connection);
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Không tải được lịch phỏng vấn.'); }
    finally { setLoading(false); }
  }, [weekEnd, weekStart]);

  useEffect(() => { void load(); }, [load]);

  const sendInvitation = async (id: string) => {
    setSending(id); setError(''); setInvitation(null);
    try { setInvitation(await InterviewService.invite(id)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Không xử lý được thư mời.'); }
    finally { setSending(''); }
  };

  const moveWeek = (days: number) => setWeekStart((current) => { const next = new Date(current); next.setDate(next.getDate() + days); return next; });
  const connectGoogle = async () => {
    setConnecting(true); setError('');
    try { window.location.assign(await InterviewService.getGoogleCalendarAuthorizeUrl()); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Không thể bắt đầu kết nối Google Calendar.'); setConnecting(false); }
  };
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-bold">Lịch phỏng vấn</h1><p className="text-muted-foreground">Theo dõi ứng viên, vòng phỏng vấn và người phụ trách trong tuần.</p></div><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={connectGoogle} disabled={connecting} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 font-medium disabled:opacity-70"><Link2 size={17}/>{connecting ? 'Đang chuyển hướng…' : googleStatus?.connected ? 'Kết nối lại Google Calendar' : 'Kết nối Google Calendar'}</button><button type="button" aria-label="Tuần trước" onClick={() => moveWeek(-7)} className="grid min-h-11 min-w-11 place-items-center rounded-lg border"><ChevronLeft/></button><button type="button" onClick={() => setWeekStart(mondayOf(new Date()))} className="min-h-11 rounded-lg border px-4 font-medium">Tuần này</button><button type="button" aria-label="Tuần sau" onClick={() => moveWeek(7)} className="grid min-h-11 min-w-11 place-items-center rounded-lg border"><ChevronRight/></button></div></header>
      <div className="rounded-xl border bg-card p-4"><div className="flex items-center gap-2 font-semibold"><CalendarDays className="text-orange-600"/> {weekStart.toLocaleDateString('vi-VN')} – {new Date(weekEnd.getTime() - 86400000).toLocaleDateString('vi-VN')}</div></div>
      <div aria-live="polite">{error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}{googleStatus?.lastError && <p className="rounded-xl bg-amber-50 p-4 text-amber-800">Google Calendar: {googleStatus.lastError}</p>}{invitation && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"><strong>{invitation.simulated ? 'Đã tạo thư mời mô phỏng.' : 'Đã gửi thư mời.'}</strong><span className="ml-2">Calendar: {invitation.calendarStatus}</span>{invitation.simulated && invitation.previewUrl && <a className="ml-2 underline break-all" href={invitation.previewUrl} target="_blank" rel="noreferrer">Mở trang xác nhận thử</a>}</div>}</div>
      {loading ? <p>Đang tải lịch…</p> : items.length === 0 ? <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Tuần này chưa có lịch phỏng vấn.</div> : <div className="space-y-4">{items.map((item) => { const date = new Date(item.scheduledAt); return <article key={item.id} className="rounded-2xl border bg-card p-5 shadow-sm"><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><div className="min-w-0 space-y-3"><div><p className="text-sm font-semibold text-orange-700">{item.roundName}</p><h2 className="break-words text-lg font-bold">{item.candidateName} · {item.jobTitle}</h2></div><div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"><span className="flex items-center gap-1.5"><Clock3 size={16}/>{date.toLocaleString('vi-VN')} · {item.durationMinutes} phút</span>{item.location && <span className="flex items-center gap-1.5"><MapPin size={16}/>{item.location}</span>}<span className="flex items-center gap-1.5"><Users size={16}/>{item.participants.map((p) => p.fullName).join(', ')}</span></div></div><div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:items-center"><span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium">{responseLabel[item.candidateResponseStatus] || item.candidateResponseStatus}</span>{item.status === 'SCHEDULED' && item.candidateResponseStatus === 'PENDING' && <button type="button" disabled={sending === item.id} onClick={() => sendInvitation(item.id)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 font-semibold text-white disabled:opacity-50"><Mail size={17}/>{sending === item.id ? 'Đang xử lý…' : 'Gửi thư mời'}</button>}</div></div></article>; })}</div>}
    </div>
  );
}
