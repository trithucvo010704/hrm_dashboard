'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/contexts/AuthContext';
import { BusinessMemberService } from '@/lib/services/business-member.service';
import type {
  BusinessMember,
  BusinessMemberStatus,
  AdminBusinessOption,
  TenantRole,
} from '@/lib/types/business-member';
import { ManagementSlideOver } from './ManagementSlideOver';
import { TeamOperationsPanel } from './TeamOperationsPanel';

type FormState = {
  email: string;
  fullName: string;
  jobTitle: string;
  phone: string;
  role: TenantRole;
  status: BusinessMemberStatus;
};

const EMPTY_FORM: FormState = {
  email: '',
  fullName: '',
  jobTitle: '',
  phone: '',
  role: 'USER',
  status: 'INVITED',
};

const STATUS_LABEL: Record<BusinessMemberStatus, string> = {
  INVITED: 'Đã mời',
  ACTIVE: 'Hoạt động',
  SUSPENDED: 'Tạm khóa',
  REMOVED: 'Đã loại bỏ',
};

const STATUS_STYLE: Record<BusinessMemberStatus, string> = {
  INVITED: 'bg-blue-50 text-blue-700',
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  SUSPENDED: 'bg-amber-50 text-amber-800',
  REMOVED: 'bg-slate-100 text-slate-500',
};

function memberRole(member: BusinessMember): TenantRole {
  return member.roles.includes('ADMIN') ? 'ADMIN' : 'USER';
}

function toForm(member: BusinessMember): FormState {
  return {
    email: member.email,
    fullName: member.fullName,
    jobTitle: member.jobTitle || '',
    phone: member.phone || '',
    role: memberRole(member),
    status: member.status,
  };
}

function resolveError(reason: unknown) {
  if (reason instanceof ApiError) {
    if (reason.status === 403) return 'Bạn không có quyền quản lý thành viên doanh nghiệp.';
    if (reason.status === 409) return reason.message || 'Thay đổi này xung đột với quy tắc quản trị.';
    return reason.message;
  }
  return reason instanceof Error ? reason.message : 'Không thể hoàn tất thao tác.';
}

export function UsersRolesManagement() {
  const { user, isSuperAdmin, refreshUser } = useAuth();
  const [members, setMembers] = useState<BusinessMember[]>([]);
  const [businesses, setBusinesses] = useState<AdminBusinessOption[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<BusinessMember | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadBusinesses = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const data = await BusinessMemberService.listBusinesses();
      setBusinesses(data);
      setSelectedBusinessId((current) => current || data[0]?.id || '');
    } catch (reason) {
      setError(resolveError(reason));
    }
  }, [isSuperAdmin]);

  const load = useCallback(async () => {
    if (isSuperAdmin && !selectedBusinessId) {
      setMembers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setMembers(await BusinessMemberService.list(isSuperAdmin ? selectedBusinessId : undefined));
    } catch (reason) {
      setError(resolveError(reason));
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, selectedBusinessId]);

  useEffect(() => {
    void loadBusinesses();
  }, [loadBusinesses]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return members;
    return members.filter((member) =>
      [member.fullName, member.email, member.jobTitle, member.status, ...member.roles]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(clean),
    );
  }, [members, query]);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initialForm), [form, initialForm]);
  const editorOpen = createOpen || Boolean(selected);
  const editing = Boolean(selected);

  const openCreate = () => {
    setSelected(null);
    setForm(EMPTY_FORM);
    setInitialForm(EMPTY_FORM);
    setFormError('');
    setCreateOpen(true);
  };

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash !== '#add-member') return;
      setSelected(null);
      setForm(EMPTY_FORM);
      setInitialForm(EMPTY_FORM);
      setFormError('');
      setCreateOpen(true);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  const openEdit = (member: BusinessMember) => {
    const next = toForm(member);
    setCreateOpen(false);
    setSelected(member);
    setForm(next);
    setInitialForm(next);
    setFormError('');
  };

  const requestClose = () => {
    if (dirty && !window.confirm('Bạn có thay đổi chưa lưu. Đóng bảng chỉnh sửa?')) return;
    setCreateOpen(false);
    setSelected(null);
    setFormError('');
  };

  const submit = async () => {
    if (!form.fullName.trim() || (!editing && !form.email.trim())) {
      setFormError('Họ tên và email là bắt buộc.');
      return;
    }
    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      let saved: BusinessMember;
      if (selected) {
        saved = await BusinessMemberService.update(selected.id, {
          fullName: form.fullName.trim(),
          jobTitle: form.jobTitle.trim(),
          phone: form.phone.trim(),
          status: form.status,
          roles: [form.role],
        }, isSuperAdmin ? selectedBusinessId : undefined);
      } else {
        saved = await BusinessMemberService.create({
          email: form.email.trim(),
          fullName: form.fullName.trim(),
          jobTitle: form.jobTitle.trim(),
          phone: form.phone.trim(),
          roles: [form.role],
        }, isSuperAdmin ? selectedBusinessId : undefined);
      }
      setNotice(selected ? `Đã cập nhật ${saved.fullName}.` : `Đã thêm ${saved.fullName}.`);
      setCreateOpen(false);
      setSelected(null);
      await load();
      if (saved.id === user?.memberId) await refreshUser();
    } catch (reason) {
      setFormError(resolveError(reason));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-600">{isSuperAdmin ? 'Platform Management' : 'Tenant Management'}</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Team Members</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {isSuperAdmin ? 'Chọn doanh nghiệp để quản lý thành viên, lịch rảnh và phân công phỏng vấn.' : 'Quản lý thành viên trong doanh nghiệp bằng hai vai trò rõ ràng: ADMIN và USER.'}
          </p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-orange-700">
          <Plus className="h-4 w-4" />
          Thêm thành viên
        </button>
      </header>

      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{notice}</div>}
      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => void load()} className="underline underline-offset-4">Thử lại</button>
        </div>
      )}

      {isSuperAdmin && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <label className="block text-sm font-black text-slate-800">Doanh nghiệp đang quản lý
            <select value={selectedBusinessId} onChange={(event) => setSelectedBusinessId(event.target.value)} className="input mt-2">
              {businesses.length === 0 && <option value="">Chưa có doanh nghiệp</option>}
              {businesses.map((business) => (
                <option key={business.id} value={business.id}>{business.companyName} · {business.memberCount} thành viên · {business.status}</option>
              ))}
            </select>
          </label>
        </section>
      )}

      <section id="members" className="scroll-mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-black text-slate-900"><UsersRound className="h-5 w-5 text-orange-600" /> Danh sách thành viên</h2>
            <p className="mt-1 text-xs font-semibold text-slate-500">{members.length} tài khoản trong doanh nghiệp</p>
          </div>
          <div className="flex gap-2">
            <label className="relative min-w-0 flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <span className="sr-only">Tìm thành viên</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm" placeholder="Tên, email, vai trò…" />
            </label>
            <button type="button" onClick={() => void load()} disabled={loading} aria-label="Làm mới danh sách" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid min-h-64 place-items-center text-sm font-semibold text-slate-500"><Loader2 className="mb-2 h-7 w-7 animate-spin text-orange-600" />Đang tải thành viên…</div>
        ) : filtered.length === 0 ? (
          <div className="grid min-h-64 place-items-center p-6 text-center"><div><UserRound className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-3 font-bold text-slate-700">Không tìm thấy thành viên</p></div></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Thành viên</th><th className="px-5 py-3">Chức danh</th><th className="px-5 py-3">Vai trò</th><th className="px-5 py-3">Trạng thái</th><th className="px-5 py-3"><span className="sr-only">Thao tác</span></th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4"><strong className="block text-slate-900">{member.fullName}</strong><span className="text-xs text-slate-500">{member.email}</span></td>
                      <td className="px-5 py-4 text-slate-600">{member.jobTitle || '—'}</td>
                      <td className="px-5 py-4"><RoleBadge role={memberRole(member)} /></td>
                      <td className="px-5 py-4"><StatusBadge status={member.status} /></td>
                      <td className="px-5 py-4 text-right"><button type="button" onClick={() => openEdit(member)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-white"><Pencil className="h-3.5 w-3.5" /> Chỉnh sửa</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((member) => (
                <article key={member.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><h3 className="truncate font-black text-slate-900">{member.fullName}</h3><p className="truncate text-xs text-slate-500">{member.email}</p></div>
                    <StatusBadge status={member.status} />
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{member.jobTitle || 'Chưa có chức danh'}</p>
                  <div className="mt-4 flex items-center justify-between"><RoleBadge role={memberRole(member)} /><button type="button" onClick={() => openEdit(member)} className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-bold">Chỉnh sửa</button></div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <div id="scheduling" className="scroll-mt-6">
        <TeamOperationsPanel members={members} businessId={isSuperAdmin ? selectedBusinessId : undefined} />
      </div>

      <ManagementSlideOver
        open={editorOpen}
        onOpenChange={(open) => { if (!open) requestClose(); }}
        title={editing ? 'Chỉnh sửa thành viên' : 'Thêm thành viên'}
        description={editing ? 'Cập nhật hồ sơ, trạng thái và quyền trong doanh nghiệp.' : 'Tạo tài khoản nội bộ mới. SUPER_ADMIN không được cấp từ giao diện này.'}
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={requestClose} disabled={saving} className="min-h-11 rounded-xl border border-slate-200 px-5 font-bold text-slate-700 disabled:opacity-50">Hủy</button>
            <button type="button" onClick={() => void submit()} disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700 disabled:opacity-50">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Thêm thành viên'}
            </button>
          </div>
        }
      >
        <MemberForm form={form} onChange={setForm} editing={editing} error={formError} />
      </ManagementSlideOver>
    </div>
  );
}

function MemberForm({ form, onChange, editing, error }: { form: FormState; onChange: (form: FormState) => void; editing: boolean; error: string }) {
  return (
    <div className="space-y-5">
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">{error}</div>}
      <Field label="Họ và tên"><input required value={form.fullName} onChange={(event) => onChange({ ...form, fullName: event.target.value })} className="input" placeholder="Nguyễn Văn A" /></Field>
      <Field label="Email"><input required type="email" value={form.email} disabled={editing} onChange={(event) => onChange({ ...form, email: event.target.value })} className="input disabled:bg-slate-100 disabled:text-slate-500" placeholder="hr@company.vn" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Chức danh"><input value={form.jobTitle} onChange={(event) => onChange({ ...form, jobTitle: event.target.value })} className="input" placeholder="Chuyên viên tuyển dụng" /></Field>
        <Field label="Số điện thoại"><input value={form.phone} onChange={(event) => onChange({ ...form, phone: event.target.value })} className="input" placeholder="090..." /></Field>
      </div>
      <fieldset>
        <legend className="text-sm font-black text-slate-800">Vai trò</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(['ADMIN', 'USER'] as const).map((role) => (
            <label key={role} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${form.role === role ? 'border-orange-300 bg-orange-50' : 'border-slate-200'}`}>
              <input type="radio" name="member-role" checked={form.role === role} onChange={() => onChange({ ...form, role })} className="mt-1" />
              <span><strong className="block text-slate-900">{role}</strong><span className="mt-1 block text-xs leading-5 text-slate-500">{role === 'ADMIN' ? 'Quản lý tenant, Settings và Users.' : 'Vận hành nghiệp vụ HRM.'}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      {editing && (
        <Field label="Trạng thái">
          <select value={form.status} onChange={(event) => onChange({ ...form, status: event.target.value as BusinessMemberStatus })} className="input">
            {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-bold text-slate-700">{label}<div className="mt-2">{children}</div></label>;
}

function RoleBadge({ role }: { role: TenantRole }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${role === 'ADMIN' ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-600'}`}>{role === 'ADMIN' && <ShieldCheck className="h-3.5 w-3.5" />}{role}</span>;
}

function StatusBadge({ status }: { status: BusinessMemberStatus }) {
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}
