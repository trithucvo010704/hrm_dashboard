'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Send, X } from 'lucide-react';
import { ApplicationService } from '@/lib/services/application.service';
import { InterviewService } from '@/lib/services/interview.service';
import { ApiError } from '@/lib/api';
import { JobService } from '@/lib/services/job.service';
import type { ApplicationListItemResponse } from '@/lib/types/application';
import type { BusinessMember, InterviewInvitation } from '@/lib/types/interview-calendar';

interface InterviewSchedulerModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: ApplicationListItemResponse | null;
}

function messageOf(error: unknown) {
  if (error instanceof ApiError && error.status === 409) {
    return 'Không thể tạo lịch vì khung giờ hoặc trạng thái hồ sơ đã thay đổi. Vui lòng kiểm tra lịch và thử lại.';
  }
  return error instanceof Error ? error.message : 'Không thể tạo lịch phỏng vấn.';
}

function defaultInterviewDate() {
  const value = new Date();
  do {
    value.setDate(value.getDate() + 1);
  } while (value.getDay() === 0 || value.getDay() === 6);
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, '0'),
    String(value.getDate()).padStart(2, '0'),
  ].join('-');
}

export function InterviewSchedulerModal({ isOpen, onClose, candidate }: InterviewSchedulerModalProps) {
  const [date, setDate] = useState(defaultInterviewDate);
  const [time, setTime] = useState('09:00');
  const [duration, setDuration] = useState('45');
  const [location, setLocation] = useState('Trực tuyến');
  const [meetingLink, setMeetingLink] = useState('');
  const [note, setNote] = useState('');
  const [members, setMembers] = useState<BusinessMember[]>([]);
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [roundId, setRoundId] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [invitation, setInvitation] = useState<InterviewInvitation | null>(null);

  useEffect(() => {
    if (!isOpen || !candidate) return;
    let active = true;
    setLoading(true); setError(''); setInvitation(null);
    Promise.all([ApplicationService.getById(candidate.id), InterviewService.getMembers()])
      .then(async ([application, businessMembers]) => {
        if (!active) return;
        const job = await JobService.getJobById(application.jobId);
        if (!active) return;
        const currentRound = job.rounds.find((round) => round.roundIndex === application.currentRoundIndex);
        if (!currentRound) throw new Error('Ứng viên chưa có vòng phỏng vấn hiện tại.');
        const available = businessMembers.filter((member) => member.status === 'ACTIVE' && member.roles.some((role) => ['OWNER', 'ADMIN', 'RECRUITER', 'INTERVIEWER'].includes(role)));
        setRoundId(currentRound.id);
        setMembers(available);
        if (available[0]) setParticipantIds([available[0].id]);
      })
      .catch((reason) => active && setError(messageOf(reason)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [candidate, isOpen]);

  const minimumDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  if (!isOpen || !candidate) return null;

  const toggleParticipant = (id: string) => setParticipantIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const submit = async () => {
    if (!date) { setError('Vui lòng chọn ngày phỏng vấn.'); return; }
    if (!time) { setError('Vui lòng chọn giờ phỏng vấn.'); return; }
    if (!roundId) { setError('Không xác định được vòng phỏng vấn hiện tại. Vui lòng đóng và mở lại hồ sơ.'); return; }
    if (participantIds.length === 0) { setError('Vui lòng chọn ít nhất một người phỏng vấn.'); return; }
    setSubmitting(true); setError(''); setInvitation(null);
    try {
      const interview = await InterviewService.create({
        applicationId: candidate.id,
        jobRoundId: roundId,
        scheduledAt: `${date}T${time}:00`,
        durationMinutes: Number(duration),
        timezone: 'Asia/Ho_Chi_Minh',
        location: location.trim() || undefined,
        meetingLink: meetingLink.trim() || undefined,
        notes: note.trim() || undefined,
        participantIds,
      });
      setInvitation(await InterviewService.invite(interview.id));
    } catch (reason) {
      setError(messageOf(reason));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="interview-title" className="my-4 w-full max-w-2xl rounded-2xl bg-background shadow-2xl">
        <header className="flex items-center justify-between border-b p-5"><div className="flex items-center gap-3"><CalendarDays className="text-orange-600"/><div><h2 id="interview-title" className="text-xl font-bold">Đặt lịch phỏng vấn</h2><p className="text-sm text-muted-foreground">{candidate.candidateFullName} · {candidate.jobTitle}</p></div></div><button type="button" onClick={onClose} aria-label="Đóng hộp thoại" className="grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-muted"><X/></button></header>
        <div className="space-y-5 p-5 sm:p-6">
          {loading ? <p aria-live="polite">Đang tải vòng phỏng vấn và thành viên…</p> : <>
            <div className="grid gap-4 sm:grid-cols-3"><label className="space-y-1.5 text-sm font-medium">Ngày<input type="date" min={minimumDate} value={date} onChange={(e) => setDate(e.target.value)} className="min-h-11 w-full rounded-lg border bg-background px-3" /></label><label className="space-y-1.5 text-sm font-medium">Giờ<input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="min-h-11 w-full rounded-lg border bg-background px-3" /></label><label className="space-y-1.5 text-sm font-medium">Thời lượng<select value={duration} onChange={(e) => setDuration(e.target.value)} className="min-h-11 w-full rounded-lg border bg-background px-3"><option value="30">30 phút</option><option value="45">45 phút</option><option value="60">60 phút</option><option value="90">90 phút</option></select></label></div>
            <fieldset><legend className="mb-2 text-sm font-medium">Người phỏng vấn</legend><div className="grid gap-2 sm:grid-cols-2">{members.map((member) => <label key={member.id} className="flex min-h-11 items-center gap-3 rounded-lg border p-3"><input type="checkbox" checked={participantIds.includes(member.id)} onChange={() => toggleParticipant(member.id)} /><span><strong className="block">{member.fullName}</strong><span className="text-xs text-muted-foreground">{member.email}</span></span></label>)}</div>{members.length === 0 && <p className="text-sm text-amber-700">Chưa có thành viên hoạt động phù hợp.</p>}</fieldset>
            <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-sm font-medium">Địa điểm<input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={255} className="min-h-11 w-full rounded-lg border bg-background px-3" /></label><label className="space-y-1.5 text-sm font-medium">Link họp trực tuyến<input type="url" value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://…" className="min-h-11 w-full rounded-lg border bg-background px-3" /></label></div>
            <label className="space-y-1.5 text-sm font-medium">Ghi chú<textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={5000} rows={3} className="w-full rounded-lg border bg-background p-3" /></label>
          </>}
          <div aria-live="polite">{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{invitation && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><strong>{invitation.simulated ? 'Đã tạo lịch và thư mời mô phỏng.' : 'Đã tạo lịch và gửi thư mời.'}</strong>{invitation.simulated && <p className="mt-2">Chế độ mô phỏng không gửi email và không hiển thị link phản hồi.</p>}</div>}</div>
        </div>
        <footer className="flex flex-col-reverse gap-3 border-t p-5 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="min-h-11 rounded-xl border px-5 font-medium">{invitation ? 'Đóng' : 'Hủy'}</button>{!invitation && <button type="button" onClick={submit} disabled={loading || submitting} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 font-semibold text-white disabled:opacity-50"><Send size={17}/>{submitting ? 'Đang tạo và gửi…' : 'Tạo lịch & gửi thư mời'}</button>}</footer>
      </section>
    </div>
  );
}
