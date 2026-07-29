'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShieldOff,
  TriangleAlert,
} from 'lucide-react';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/contexts/AuthContext';
import { PlatformAdministratorService } from '@/lib/services/platform-administrator.service';
import type {
  PlatformAdministrator,
  PlatformAdministratorStatus,
} from '@/lib/types/platform-administrator';
import { ManagementSlideOver } from './ManagementSlideOver';

const STATUS_LABEL: Record<PlatformAdministratorStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Đã thu hồi',
};

const STATUS_STYLE: Record<PlatformAdministratorStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  INACTIVE: 'bg-slate-100 text-slate-600',
};

function resolveError(reason: unknown) {
  if (reason instanceof ApiError) {
    if (reason.status === 403) {
      return 'Phiên hiện tại không có quyền SUPER_ADMIN để quản lý quản trị viên nền tảng.';
    }
    if (reason.status === 409) {
      return reason.message || 'Thao tác xung đột với quy tắc bảo vệ SUPER_ADMIN.';
    }
    return reason.message;
  }
  return reason instanceof Error ? reason.message : 'Không thể hoàn tất thao tác.';
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export function PlatformAdministratorsManagement() {
  const { user } = useAuth();
  const [administrators, setAdministrators] = useState<PlatformAdministrator[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [changingId, setChangingId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAdministrators(await PlatformAdministratorService.list());
    } catch (reason) {
      setError(resolveError(reason));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return administrators;
    return administrators.filter((administrator) =>
      `${administrator.email} ${administrator.status}`.toLowerCase().includes(clean),
    );
  }, [administrators, query]);

  const openCreate = () => {
    setEmail('');
    setFormError('');
    setCreateOpen(true);
  };

  const create = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setFormError('Nhập một địa chỉ email hợp lệ.');
      return;
    }

    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const created = await PlatformAdministratorService.create({ email: normalizedEmail });
      setCreateOpen(false);
      setEmail('');
      setNotice(`Đã cấp quyền SUPER_ADMIN cho ${created.email}.`);
      await load();
    } catch (reason) {
      setFormError(resolveError(reason));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (administrator: PlatformAdministrator) => {
    const activating = administrator.status === 'INACTIVE';
    const action = activating ? 'kích hoạt lại' : 'thu hồi';
    if (!window.confirm(`Xác nhận ${action} quyền SUPER_ADMIN của ${administrator.email}?`)) return;

    setChangingId(administrator.id);
    setError('');
    setNotice('');
    try {
      const updated = activating
        ? await PlatformAdministratorService.activate(administrator.id)
        : await PlatformAdministratorService.revoke(administrator.id);
      setAdministrators((current) =>
        current.map((item) => item.id === updated.id ? updated : item),
      );
      setNotice(
        activating
          ? `Đã kích hoạt lại quyền SUPER_ADMIN cho ${updated.email}.`
          : `Đã thu hồi quyền SUPER_ADMIN của ${updated.email}.`,
      );
    } catch (reason) {
      setError(resolveError(reason));
    } finally {
      setChangingId('');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-600">
            Platform Management
          </p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Platform Administrators</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Quản lý tài khoản có toàn quyền AI Management và quản trị nền tảng trên toàn hệ thống.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Thêm SUPER_ADMIN
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-orange-600">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-black text-slate-950">
                {administrators.filter((item) => item.status === 'ACTIVE').length}
              </p>
              <p className="text-xs font-bold text-slate-500">SUPER_ADMIN đang hoạt động</p>
            </div>
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-600">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-black text-slate-950">{administrators.length}</p>
              <p className="text-xs font-bold text-slate-500">Tổng tài khoản đã cấu hình</p>
            </div>
          </div>
        </article>
      </section>

      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => void load()} className="underline underline-offset-4">
            Thử lại
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-black text-slate-900">
              <ShieldCheck className="h-5 w-5 text-orange-600" />
              Danh sách quản trị viên nền tảng
            </h2>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Quyền được áp dụng lại khi đăng nhập hoặc làm mới phiên.
            </p>
          </div>
          <div className="flex gap-2">
            <label className="relative min-w-0 flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <span className="sr-only">Tìm quản trị viên</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm"
                placeholder="Tìm theo email hoặc trạng thái…"
              />
            </label>
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              aria-label="Làm mới danh sách"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid min-h-64 place-items-center text-sm font-semibold text-slate-500">
            <div className="text-center">
              <Loader2 className="mx-auto mb-2 h-7 w-7 animate-spin text-orange-600" />
              Đang tải quản trị viên…
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid min-h-64 place-items-center p-6 text-center">
            <div>
              <ShieldCheck className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 font-bold text-slate-700">
                {administrators.length === 0 ? 'Chưa có quản trị viên nền tảng' : 'Không tìm thấy quản trị viên'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {administrators.length === 0 ? 'Thêm email đầu tiên để cấp quyền SUPER_ADMIN.' : 'Thử từ khóa khác.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Tài khoản</th>
                    <th className="px-5 py-3">Trạng thái</th>
                    <th className="px-5 py-3">Ngày cấp</th>
                    <th className="px-5 py-3">Cập nhật</th>
                    <th className="px-5 py-3"><span className="sr-only">Thao tác</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((administrator) => (
                    <tr key={administrator.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <strong className="block text-slate-900">{administrator.email}</strong>
                        {administrator.email.toLowerCase() === user?.email.toLowerCase() && (
                          <span className="mt-1 block text-xs font-semibold text-orange-600">Tài khoản hiện tại</span>
                        )}
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={administrator.status} /></td>
                      <td className="px-5 py-4 text-slate-600">{formatDateTime(administrator.createdAt)}</td>
                      <td className="px-5 py-4 text-slate-600">{formatDateTime(administrator.updatedAt)}</td>
                      <td className="px-5 py-4 text-right">
                        <StatusAction
                          administrator={administrator}
                          currentEmail={user?.email}
                          loading={changingId === administrator.id}
                          onClick={() => void changeStatus(administrator)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((administrator) => (
                <article key={administrator.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-black text-slate-900">{administrator.email}</h3>
                      {administrator.email.toLowerCase() === user?.email.toLowerCase() && (
                        <p className="mt-1 text-xs font-semibold text-orange-600">Tài khoản hiện tại</p>
                      )}
                    </div>
                    <StatusBadge status={administrator.status} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="font-bold text-slate-400">Ngày cấp</dt>
                      <dd className="mt-1 text-slate-700">{formatDateTime(administrator.createdAt)}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-slate-400">Cập nhật</dt>
                      <dd className="mt-1 text-slate-700">{formatDateTime(administrator.updatedAt)}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex justify-end">
                    <StatusAction
                      administrator={administrator}
                      currentEmail={user?.email}
                      loading={changingId === administrator.id}
                      onClick={() => void changeStatus(administrator)}
                    />
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <ManagementSlideOver
        open={createOpen}
        onOpenChange={(open) => {
          if (!saving) setCreateOpen(open);
        }}
        title="Thêm SUPER_ADMIN"
        description="Cấp quyền quản trị toàn hệ thống cho một địa chỉ email."
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              disabled={saving}
              className="min-h-11 rounded-xl border border-slate-200 px-5 font-bold text-slate-700 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => void create()}
              disabled={saving}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 font-bold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Đang cấp quyền…' : 'Cấp quyền SUPER_ADMIN'}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {formError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
              {formError}
            </div>
          )}
          <label className="block text-sm font-bold text-slate-700">
            Email
            <input
              required
              autoFocus
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void create();
              }}
              className="input mt-2"
              placeholder="admin@company.vn"
            />
          </label>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Tài khoản này có thể quản lý cấu hình AI và danh sách SUPER_ADMIN trên toàn hệ thống.
          </div>
        </div>
      </ManagementSlideOver>
    </div>
  );
}

function StatusBadge({ status }: { status: PlatformAdministratorStatus }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function StatusAction({
  administrator,
  currentEmail,
  loading,
  onClick,
}: {
  administrator: PlatformAdministrator;
  currentEmail?: string;
  loading: boolean;
  onClick: () => void;
}) {
  const active = administrator.status === 'ACTIVE';
  const selfRevoke = active
    && administrator.email.toLowerCase() === currentEmail?.toLowerCase();

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || selfRevoke}
      title={selfRevoke ? 'Bạn không thể tự thu hồi quyền của tài khoản đang đăng nhập.' : undefined}
      className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
        active
          ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
          : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
      }`}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : active ? (
        <ShieldOff className="h-3.5 w-3.5" />
      ) : (
        <RotateCcw className="h-3.5 w-3.5" />
      )}
      {active ? 'Thu hồi' : 'Kích hoạt lại'}
    </button>
  );
}
