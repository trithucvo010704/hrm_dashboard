'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Clock3, Loader2, Pencil, RefreshCw } from 'lucide-react';
import { InterviewService } from '@/lib/services/interview.service';
import type { BusinessMember } from '@/lib/types/business-member';
import type { InterviewCalendarItem, InterviewerAvailability } from '@/lib/types/interview-calendar';
import { ManagementSlideOver } from './ManagementSlideOver';

const DAY_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
const dateInput = (value: string) => value ? new Date(value).toISOString().slice(0, 16) : '';

export function TeamOperationsPanel({ members, businessId }: { members: BusinessMember[]; businessId?: string }) {
  const [availabilityMember, setAvailabilityMember] = useState<BusinessMember | null>(null);
  const [availability, setAvailability] = useState<InterviewerAvailability | null>(null);
  const [interviews, setInterviews] = useState<InterviewCalendarItem[]>([]);
  const [selectedInterview, setSelectedInterview] = useState<InterviewCalendarItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const range = useCallback(() => {
    const from = new Date(); from.setDate(from.getDate() - 7);
    const to = new Date(); to.setDate(to.getDate() + 85);
    return { from: from.toISOString(), to: to.toISOString() };
  }, []);

  const loadInterviews = useCallback(async () => {
    if (businessId === '') return;
    setLoading(true); setError('');
    try {
      const { from, to } = range();
      setInterviews(await InterviewService.getRange(from, to, businessId));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Không tải được lịch phỏng vấn.'); }
    finally { setLoading(false); }
  }, [businessId, range]);

  useEffect(() => { void loadInterviews(); }, [loadInterviews]);

  const openAvailability = async (member: BusinessMember) => {
    setAvailabilityMember(member); setAvailability(null); setError('');
    try {
      const { from, to } = range();
      setAvailability(await InterviewService.getAvailability(member.id, from, to, businessId));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Không tải được lịch rảnh.'); }
  };

  const saveAvailability = async () => {
    if (!availabilityMember || !availability) return;
    setSaving(true); setError('');
    try {
      const saved = await InterviewService.replaceWeeklyAvailability(availabilityMember.id, {
        timezone: availability.timezone,
        slots: availability.weeklySlots.map(({ dayOfWeek, startTime, endTime }) => ({ dayOfWeek, startTime, endTime })),
      }, businessId);
      setAvailability(saved); setAvailabilityMember(null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Không lưu được lịch rảnh.'); }
    finally { setSaving(false); }
  };

  const saveInterview = async () => {
    if (!selectedInterview) return;
    setSaving(true); setError('');
    try {
      await InterviewService.update(selectedInterview.id, {
        scheduledAt: selectedInterview.scheduledAt,
        durationMinutes: selectedInterview.durationMinutes,
        timezone: selectedInterview.timezone,
        location: selectedInterview.location || '',
        meetingLink: selectedInterview.meetingLink || '',
        notes: selectedInterview.notes || '',
        participantIds: selectedInterview.participants.map((item) => item.memberId),
      }, businessId);
      setSelectedInterview(null); await loadInterviews();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Không lưu được lịch phỏng vấn.'); }
    finally { setSaving(false); }
  };

  const status = async (action: 'cancel' | 'complete') => {
    if (!selectedInterview) return;
    setSaving(true); setError('');
    try {
      await InterviewService.changeStatus(selectedInterview.id, action, businessId);
      setSelectedInterview(null); await loadInterviews();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Không cập nhật được trạng thái.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {error && <div role="alert" className="xl:col-span-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-800">{error}</div>}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b p-5"><h2 className="flex items-center gap-2 font-black"><Clock3 className="h-5 w-5 text-orange-600" /> Lịch rảnh & phân công</h2><p className="mt-1 text-xs text-slate-500">Thiết lập khung giờ làm việc cho từng thành viên.</p></header>
        <div className="max-h-[430px] divide-y overflow-y-auto">{members.map((member) => <article key={member.id} className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><strong className="block truncate">{member.fullName}</strong><span className="text-xs text-slate-500">{member.jobTitle || member.email}</span></div><button type="button" className="button-secondary shrink-0" onClick={() => void openAvailability(member)}>Lịch rảnh</button></article>)}</div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center justify-between border-b p-5"><div><h2 className="flex items-center gap-2 font-black"><CalendarClock className="h-5 w-5 text-orange-600" /> Lịch phỏng vấn</h2><p className="mt-1 text-xs text-slate-500">7 ngày trước đến 85 ngày tới.</p></div><button className="button-icon" onClick={() => void loadInterviews()} aria-label="Làm mới lịch"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></button></header>
        <div className="max-h-[430px] divide-y overflow-y-auto">{!loading && interviews.length === 0 && <p className="p-6 text-sm text-slate-500">Chưa có lịch phỏng vấn trong khoảng này.</p>}{interviews.map((item) => <article key={item.id} className="flex items-start justify-between gap-3 p-4"><div className="min-w-0"><strong className="block truncate">{item.candidateName} · {item.jobTitle}</strong><p className="mt-1 text-xs text-slate-500">{new Date(item.scheduledAt).toLocaleString('vi-VN')} · {item.durationMinutes} phút</p><span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-1 text-[10px] font-black">{item.status}</span></div><button className="button-icon" onClick={() => setSelectedInterview(item)} aria-label="Chỉnh sửa lịch"><Pencil className="h-4 w-4" /></button></article>)}</div>
      </section>

      <ManagementSlideOver open={Boolean(availabilityMember)} onOpenChange={(open) => { if (!open) setAvailabilityMember(null); }} title={`Lịch rảnh · ${availabilityMember?.fullName ?? ''}`} description="Lịch tuần dùng để kiểm tra xung đột khi phân công phỏng vấn." size="lg" footer={<div className="flex justify-end gap-3"><button className="button-secondary" onClick={() => setAvailabilityMember(null)}>Hủy</button><button className="button-primary" disabled={saving || !availability} onClick={() => void saveAvailability()}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}Lưu lịch rảnh</button></div>}>
        {!availability ? <Loader2 className="mx-auto h-7 w-7 animate-spin text-orange-600" /> : <div className="space-y-5"><label className="text-sm font-bold">Timezone<input className="input mt-2" value={availability.timezone} onChange={(event) => setAvailability({ ...availability, timezone: event.target.value })} /></label><div className="space-y-3">{availability.weeklySlots.map((slot, index) => <div key={`${slot.id}-${index}`} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2"><select className="input" value={slot.dayOfWeek} onChange={(event) => { const weeklySlots = [...availability.weeklySlots]; weeklySlots[index] = { ...slot, dayOfWeek: Number(event.target.value) }; setAvailability({ ...availability, weeklySlots }); }}>{DAY_LABELS.map((label, day) => <option key={label} value={day + 1}>{label}</option>)}</select><input className="input" type="time" value={slot.startTime.slice(0, 5)} onChange={(event) => { const weeklySlots = [...availability.weeklySlots]; weeklySlots[index] = { ...slot, startTime: event.target.value }; setAvailability({ ...availability, weeklySlots }); }} /><input className="input" type="time" value={slot.endTime.slice(0, 5)} onChange={(event) => { const weeklySlots = [...availability.weeklySlots]; weeklySlots[index] = { ...slot, endTime: event.target.value }; setAvailability({ ...availability, weeklySlots }); }} /><button className="button-icon" onClick={() => setAvailability({ ...availability, weeklySlots: availability.weeklySlots.filter((_, i) => i !== index) })}>×</button></div>)}</div><button className="button-secondary" onClick={() => setAvailability({ ...availability, weeklySlots: [...availability.weeklySlots, { id: `new-${Date.now()}`, dayOfWeek: 1, startTime: '08:00', endTime: '17:00' }] })}>Thêm khung giờ</button></div>}
      </ManagementSlideOver>

      <ManagementSlideOver open={Boolean(selectedInterview)} onOpenChange={(open) => { if (!open) setSelectedInterview(null); }} title="Chỉnh sửa lịch phỏng vấn" description="Cập nhật thời gian, địa điểm và người tham gia." size="lg" footer={<div className="flex flex-wrap justify-end gap-3">{selectedInterview?.status === 'SCHEDULED' && <><button className="button-secondary text-rose-700" disabled={saving} onClick={() => void status('cancel')}>Hủy lịch</button><button className="button-secondary" disabled={saving} onClick={() => void status('complete')}>Hoàn thành</button></>}<button className="button-primary" disabled={saving} onClick={() => void saveInterview()}>Lưu thay đổi</button></div>}>
        {selectedInterview && <div className="space-y-5"><label className="block text-sm font-bold">Thời gian<input className="input mt-2" type="datetime-local" value={dateInput(selectedInterview.scheduledAt)} onChange={(event) => setSelectedInterview({ ...selectedInterview, scheduledAt: new Date(event.target.value).toISOString() })} /></label><label className="block text-sm font-bold">Thời lượng (phút)<input className="input mt-2" type="number" min={1} value={selectedInterview.durationMinutes} onChange={(event) => setSelectedInterview({ ...selectedInterview, durationMinutes: Number(event.target.value) })} /></label><label className="block text-sm font-bold">Địa điểm<input className="input mt-2" value={selectedInterview.location || ''} onChange={(event) => setSelectedInterview({ ...selectedInterview, location: event.target.value })} /></label><fieldset><legend className="text-sm font-bold">Người tham gia</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{members.map((member) => { const checked = selectedInterview.participants.some((item) => item.memberId === member.id); return <label key={member.id} className="flex items-center gap-2 rounded-xl border p-3 text-sm"><input type="checkbox" checked={checked} onChange={(event) => setSelectedInterview({ ...selectedInterview, participants: event.target.checked ? [...selectedInterview.participants, { memberId: member.id, fullName: member.fullName, email: member.email, role: 'INTERVIEWER', required: true }] : selectedInterview.participants.filter((item) => item.memberId !== member.id) })} />{member.fullName}</label>; })}</div></fieldset></div>}
      </ManagementSlideOver>
    </div>
  );
}
