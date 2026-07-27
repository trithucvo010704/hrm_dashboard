'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarClock, Loader2, Plus, Trash2, X } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { InterviewService } from '@/lib/services/interview.service';
import type {
  AvailabilityException,
  AvailabilityExceptionType,
  BusinessMember,
  CreateAvailabilityExceptionRequest,
  InterviewerAvailability,
} from '@/lib/types/interview-calendar';

type Props = {
  onClose: () => void;
};

function localDateTime(value: Date) {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`;
}

function localDateTimeInput(value: Date) {
  return localDateTime(value).slice(0, 16);
}

function readableError(reason: unknown, action: string) {
  if (reason instanceof ApiError) {
    if (reason.status === 403) return 'Bạn không có quyền sửa ngoại lệ lịch rảnh của người phỏng vấn này.';
    if (reason.status === 404) return 'Ngoại lệ hoặc người phỏng vấn không còn tồn tại. Danh sách sẽ được tải lại.';
  }
  return reason instanceof Error ? reason.message : `Không thể ${action}. Vui lòng thử lại.`;
}

function exceptionLabel(type: AvailabilityExceptionType) {
  return type === 'UNAVAILABLE' ? 'Không rảnh' : 'Có thể nhận lịch';
}

function exceptionTone(type: AvailabilityExceptionType) {
  return type === 'UNAVAILABLE'
    ? 'bg-rose-100 text-rose-800'
    : 'bg-emerald-100 text-emerald-800';
}

function displayRange(exception: AvailabilityException) {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  };
  return `${new Date(exception.startsAt).toLocaleString('vi-VN', options)} – ${new Date(exception.endsAt).toLocaleString('vi-VN', options)}`;
}

export default function AvailabilityExceptionsPanel({ onClose }: Props) {
  const [members, setMembers] = useState<BusinessMember[]>([]);
  const [memberId, setMemberId] = useState('');
  const [availability, setAvailability] = useState<InterviewerAvailability | null>(null);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const availabilityRange = useMemo(() => {
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    const to = new Date(from);
    to.setDate(to.getDate() + 365);
    return { from: localDateTime(from), to: localDateTime(to) };
  }, []);

  const loadAvailability = useCallback(async (selectedMemberId: string) => {
    if (!selectedMemberId) {
      setAvailability(null);
      return;
    }
    setLoadingAvailability(true);
    setError('');
    try {
      setAvailability(await InterviewService.getAvailability(selectedMemberId, availabilityRange.from, availabilityRange.to));
    } catch (reason) {
      setAvailability(null);
      setError(readableError(reason, 'tải ngoại lệ lịch rảnh'));
    } finally {
      setLoadingAvailability(false);
    }
  }, [availabilityRange]);

  useEffect(() => {
    const loadMembers = async () => {
      setLoadingMembers(true);
      setError('');
      try {
        const response = await InterviewService.getMembers();
        const activeMembers = response.filter((member) => member.status === 'ACTIVE');
        setMembers(activeMembers);
        const firstMemberId = activeMembers[0]?.id ?? '';
        setMemberId(firstMemberId);
        if (firstMemberId) await loadAvailability(firstMemberId);
      } catch (reason) {
        setError(readableError(reason, 'tải danh sách người phỏng vấn'));
      } finally {
        setLoadingMembers(false);
      }
    };
    void loadMembers();
  }, [loadAvailability]);

  const selectMember = (nextMemberId: string) => {
    setMemberId(nextMemberId);
    setConfirmingId(null);
    setNotice('');
    void loadAvailability(nextMemberId);
  };

  const addException = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!memberId || saving) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const request: CreateAvailabilityExceptionRequest = {
      startsAt: String(values.get('startsAt') || ''),
      endsAt: String(values.get('endsAt') || ''),
      type: values.get('type') as AvailabilityExceptionType,
      reason: String(values.get('reason') || '').trim() || undefined,
    };
    setSaving(true);
    setError('');
    setNotice('');
    try {
      setAvailability(await InterviewService.addAvailabilityException(memberId, request));
      setNotice('Đã thêm ngoại lệ lịch rảnh. Thay đổi này không sửa hoặc hủy lịch phỏng vấn đã tồn tại.');
      form.reset();
    } catch (reason) {
      setError(readableError(reason, 'thêm ngoại lệ lịch rảnh'));
    } finally {
      setSaving(false);
    }
  };

  const deleteException = async (exceptionId: string) => {
    if (!memberId || deletingId) return;
    setDeletingId(exceptionId);
    setError('');
    setNotice('');
    try {
      await InterviewService.deleteAvailabilityException(memberId, exceptionId);
      setConfirmingId(null);
      setNotice('Đã xóa ngoại lệ lịch rảnh. Thay đổi này không sửa hoặc hủy lịch phỏng vấn đã tồn tại.');
      await loadAvailability(memberId);
    } catch (reason) {
      setError(readableError(reason, 'xóa ngoại lệ lịch rảnh'));
      if (reason instanceof ApiError && reason.status === 404) await loadAvailability(memberId);
    } finally {
      setDeletingId(null);
    }
  };

  const firstStart = useMemo(() => localDateTimeInput(new Date()), []);
  const firstEnd = useMemo(() => {
    const value = new Date();
    value.setHours(value.getHours() + 1, 0, 0, 0);
    return localDateTimeInput(value);
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="availability-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="availability-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900"><CalendarClock className="size-5 text-orange-600" /> Ngoại lệ lịch rảnh</h2>
          <p className="mt-1 text-sm text-slate-500">Quản lý ngoại lệ trong 12 tháng tới. Việc này không tạo, hủy hoặc đồng bộ Google Calendar.</p>
        </div>
        <button type="button" onClick={onClose} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"><X className="size-4" /> Đóng</button>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">
          <label className="block text-sm font-semibold text-slate-700" htmlFor="availability-member">Người phỏng vấn</label>
          <select id="availability-member" value={memberId} disabled={loadingMembers} onChange={(event) => selectMember(event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm disabled:opacity-60">
            {loadingMembers ? <option>Đang tải người phỏng vấn…</option> : members.length === 0 ? <option value="">Không có người phỏng vấn đang hoạt động</option> : members.map((member) => <option key={member.id} value={member.id}>{member.fullName} · {member.email}</option>)}
          </select>

          <form onSubmit={(event) => void addException(event)} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-bold text-slate-800">Thêm ngoại lệ</h3>
            <label className="block text-sm font-medium text-slate-700" htmlFor="availability-start">Bắt đầu<input id="availability-start" name="startsAt" type="datetime-local" defaultValue={firstStart} required className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3" /></label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="availability-end">Kết thúc<input id="availability-end" name="endsAt" type="datetime-local" defaultValue={firstEnd} required className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3" /></label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="availability-type">Trạng thái<select id="availability-type" name="type" defaultValue="UNAVAILABLE" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3"><option value="UNAVAILABLE">Không rảnh</option><option value="AVAILABLE">Có thể nhận lịch</option></select></label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="availability-reason">Lý do <span className="font-normal text-slate-400">(tùy chọn)</span><textarea id="availability-reason" name="reason" maxLength={255} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Ví dụ: nghỉ phép" /></label>
            <button type="submit" disabled={!memberId || saving} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">{saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}{saving ? 'Đang thêm…' : 'Thêm ngoại lệ'}</button>
          </form>
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-slate-800">Danh sách ngoại lệ</h3>
          {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
          {notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{notice}</p>}
          {loadingAvailability ? (
            <div className="mt-4 flex min-h-36 items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-slate-500"><Loader2 className="size-4 animate-spin" /> Đang tải ngoại lệ…</div>
          ) : !memberId ? (
            <div className="mt-4 rounded-xl border border-dashed p-6 text-sm text-slate-500">Chọn người phỏng vấn để xem ngoại lệ.</div>
          ) : (availability?.exceptions.length ?? 0) === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed p-6 text-sm text-slate-500">Chưa có ngoại lệ nào trong 12 tháng tới.</div>
          ) : (
            <ul className="mt-4 space-y-3">
              {availability?.exceptions.map((exception) => (
                <li key={exception.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${exceptionTone(exception.type)}`}>{exceptionLabel(exception.type)}</span>
                      <p className="mt-2 text-sm font-semibold text-slate-800">{displayRange(exception)}</p>
                      {exception.reason && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">{exception.reason}</p>}
                    </div>
                    {confirmingId === exception.id ? (
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <span className="w-full text-right text-xs font-medium text-rose-700">Xóa ngoại lệ này?</span>
                        <button type="button" onClick={() => void deleteException(exception.id)} disabled={deletingId === exception.id} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-rose-600 px-3 text-sm font-semibold text-white disabled:opacity-50">{deletingId === exception.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />} Xác nhận xóa</button>
                        <button type="button" onClick={() => setConfirmingId(null)} disabled={deletingId === exception.id} className="min-h-9 rounded-lg border px-3 text-sm font-semibold text-slate-600">Hủy</button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setConfirmingId(exception.id)} disabled={deletingId !== null} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-200 px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"><Trash2 className="size-4" /> Xóa</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
