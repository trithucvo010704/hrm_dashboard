"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, Boxes, CheckCircle2, Cpu, ImageIcon, Loader2, Plus, RefreshCw, Share2 as Facebook, Users,
} from "lucide-react";
import { SocialResourceService } from "@/lib/services/social-resource.service";
import { WorkerDeviceService } from "@/lib/services/worker-device.service";
import type { WorkerDeviceResponse } from "@/lib/types/social-campaign";
import type {
  FacebookAccountResource, SocialMediaAsset, SocialMediaAssetType, SocialResource, SocialResourceOverview,
  SocialPermissionStatus, WorkerProfileResource,
} from "@/lib/types/social-resource";

type Section = "overview" | "profiles" | "accounts" | "resources" | "media";

const sections: { id: Section; label: string }[] = [
  { id: "overview", label: "Tổng quan" },
  { id: "profiles", label: "Worker & Profile" },
  { id: "accounts", label: "Facebook Accounts" },
  { id: "resources", label: "Pages & Groups" },
  { id: "media", label: "Media Assets" },
];

const statusTone: Record<string, string> = {
  READY: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  HEALTHY: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ALLOWED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  BUSY: "bg-blue-50 text-blue-700 ring-blue-200",
  CHECKPOINT: "bg-amber-50 text-amber-800 ring-amber-200",
  LOGIN_REQUIRED: "bg-amber-50 text-amber-800 ring-amber-200",
  DEGRADED: "bg-amber-50 text-amber-800 ring-amber-200",
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  JOIN_REQUIRED: "bg-amber-50 text-amber-800 ring-amber-200",
  ERROR: "bg-rose-50 text-rose-700 ring-rose-200",
  EXPIRED: "bg-rose-50 text-rose-700 ring-rose-200",
  DENIED: "bg-rose-50 text-rose-700 ring-rose-200",
  DISABLED: "bg-slate-100 text-slate-600 ring-slate-200",
  OFFLINE: "bg-slate-100 text-slate-600 ring-slate-200",
};

const permissionStatusLabel: Record<SocialPermissionStatus, string> = {
  UNKNOWN: "Chưa xác minh quyền",
  ALLOWED: "Được phép đăng",
  JOIN_REQUIRED: "Cần tham gia Group",
  DENIED: "Không được phép đăng",
};

const permissionStatusOptions: SocialPermissionStatus[] = ["UNKNOWN", "ALLOWED", "JOIN_REQUIRED", "DENIED"];

function Status({ value }: { value: string }) {
  const label = value in permissionStatusLabel
    ? permissionStatusLabel[value as SocialPermissionStatus]
    : value.replaceAll("_", " ");
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${statusTone[value] ?? "bg-slate-100 text-slate-600 ring-slate-200"}`}>{label}</span>;
}

function errorText(error: unknown) {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: unknown } } }).response;
    if (typeof response?.data?.message === "string" && response.data.message.trim()) {
      return response.data.message;
    }
  }
  if (error && typeof error === "object" && "message" in error) return String(error.message);
  return "Không thể tải dữ liệu Social Resource.";
}

export default function ResourceManagerTab() {
  const [section, setSection] = useState<Section>("overview");
  const [overview, setOverview] = useState<SocialResourceOverview | null>(null);
  const [devices, setDevices] = useState<WorkerDeviceResponse[]>([]);
  const [profiles, setProfiles] = useState<WorkerProfileResource[]>([]);
  const [accounts, setAccounts] = useState<FacebookAccountResource[]>([]);
  const [resources, setResources] = useState<SocialResource[]>([]);
  const [assets, setAssets] = useState<SocialMediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summary, deviceList, profileList, accountList, resourceList, assetList] = await Promise.all([
        SocialResourceService.overview(), WorkerDeviceService.listDevices(), SocialResourceService.listProfiles(),
        SocialResourceService.listAccounts(), SocialResourceService.listResources(), SocialResourceService.listMediaAssets(),
      ]);
      setOverview(summary); setDevices(deviceList); setProfiles(profileList); setAccounts(accountList);
      setResources(resourceList); setAssets(assetList);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  return (
    <section className="space-y-5" aria-labelledby="resource-manager-title">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Social Resource Manager · V1</p>
          <h3 id="resource-manager-title" className="mt-1 text-2xl font-black text-slate-900">Tài nguyên đăng tuyển</h3>
          <p className="mt-1 text-sm text-slate-500">Worker → Chrome Profile → Facebook Account → Page/Group. Hệ thống không nhận mật khẩu hoặc cookie.</p>
        </div>
        <button type="button" onClick={() => void reload()} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Làm mới
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1">
        <div className="flex min-w-max gap-1" role="tablist" aria-label="Quản lý tài nguyên social">
          {sections.map((item) => <button key={item.id} type="button" role="tab" aria-selected={section === item.id} onClick={() => setSection(item.id)} className={`min-h-11 rounded-xl px-4 text-sm font-bold ${section === item.id ? "bg-orange-500 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>{item.label}</button>)}
        </div>
      </div>

      {error && <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><span>{error}</span></div>}
      {loading ? <div className="grid min-h-56 place-items-center rounded-2xl border border-slate-200 bg-white"><Loader2 className="h-7 w-7 animate-spin text-orange-500" /><span className="sr-only">Đang tải tài nguyên</span></div> : (
        <>
          {section === "overview" && <Overview data={overview} />}
          {section === "profiles" && <Profiles devices={devices} profiles={profiles} onChanged={reload} />}
          {section === "accounts" && <Accounts profiles={profiles} accounts={accounts} onChanged={reload} />}
          {section === "resources" && <Resources profiles={profiles} accounts={accounts} resources={resources} onChanged={reload} />}
          {section === "media" && <Media assets={assets} onChanged={reload} />}
        </>
      )}
    </section>
  );
}

function Overview({ data }: { data: SocialResourceOverview | null }) {
  const cards = [
    ["Workers", data?.workers ?? 0, Cpu], ["Chrome profiles sẵn sàng", `${data?.readyProfiles ?? 0}/${data?.profiles ?? 0}`, CheckCircle2],
    ["Facebook accounts", data?.facebookAccounts ?? 0, Users], ["Page/Group sẵn sàng", `${data?.readyResources ?? 0}/${data?.resources ?? 0}`, Facebook],
    ["Media assets", data?.mediaAssets ?? 0, ImageIcon],
  ] as const;
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{cards.map(([label, value, Icon]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-orange-600"><Icon className="h-5 w-5" /></div><p className="mt-5 text-2xl font-black text-slate-900">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></article>)}</div>;
}

function Profiles({ devices, profiles, onChanged }: { devices: WorkerDeviceResponse[]; profiles: WorkerProfileResource[]; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState(false); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const values = new FormData(event.currentTarget); setSaving(true); setFormError(null); try { await SocialResourceService.createProfile({ workerDeviceId: String(values.get("device")), profileKey: String(values.get("key")), displayName: String(values.get("name")) }); setOpen(false); await onChanged(); } catch (cause) { setFormError(errorText(cause)); } finally { setSaving(false); } }
  async function openFacebookProfile(profileKey: string) { setFormError(null); try { await WorkerDeviceService.openLocalFacebookProfile(profileKey); } catch (cause) { setFormError(errorText(cause)); } }
  return <div className="space-y-4"><SectionHeader icon={Cpu} title="Worker & Chrome Profiles" action={() => setOpen(!open)} actionLabel="Thêm profile" />{open && <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4 md:grid-cols-3"><Field label="Worker device"><select required name="device" className="input"><option value="">Chọn Worker</option>{devices.filter((device) => !device.revokedAt).map((device) => <option key={device.id} value={device.id}>{device.deviceName || device.deviceUid}</option>)}</select></Field><Field label="Profile key"><input required name="key" pattern="[A-Za-z0-9_-]+" className="input" placeholder="recruiter_01" /></Field><Field label="Tên hiển thị"><input required name="name" className="input" placeholder="Facebook tuyển dụng" /></Field>{formError && <p role="alert" className="text-sm text-rose-700 md:col-span-3">{formError}</p>}<button disabled={saving} className="min-h-11 rounded-xl bg-orange-500 px-4 font-bold text-white md:col-start-3">{saving ? "Đang lưu…" : "Lưu profile"}</button></form>}{formError && !open && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{formError}</p>}<CardGrid empty="Chưa có Chrome Profile. Hãy pair Worker rồi tạo profile; đăng nhập Facebook được thực hiện thủ công trên Worker.">{profiles.map((profile) => <article key={profile.id} className="card"><div className="flex items-start justify-between gap-3"><div><h4 className="font-black text-slate-900">{profile.displayName}</h4><p className="text-xs text-slate-500">{profile.deviceName} · {profile.profileKey}</p></div><Status value={profile.status} /></div>{profile.lastError && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{profile.lastError}</p>}<p className="mt-4 text-xs text-slate-400">Health: {profile.lastHealthAt ? new Date(profile.lastHealthAt).toLocaleString("vi-VN") : "chưa báo cáo"}</p><button type="button" onClick={() => void openFacebookProfile(profile.profileKey)} className="mt-4 min-h-11 w-full rounded-xl border border-orange-200 bg-orange-50 px-4 text-sm font-bold text-orange-700 hover:bg-orange-100">Mở Chrome đăng nhập profile này</button></article>)}</CardGrid></div>;
}

function Accounts({ profiles, accounts, onChanged }: { profiles: WorkerProfileResource[]; accounts: FacebookAccountResource[]; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState(false); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const values = new FormData(event.currentTarget); setSaving(true); setFormError(null); try { await SocialResourceService.createAccount({ workerProfileId: String(values.get("profile")), externalAccountId: String(values.get("external")), displayName: String(values.get("name")), confirmedCurrentSession: values.get("confirmed") === "on" }); setOpen(false); await onChanged(); } catch (cause) { setFormError(errorText(cause)); } finally { setSaving(false); } }
  const profileName = (id: string) => profiles.find((profile) => profile.id === id)?.displayName ?? "Profile không khả dụng";
  return <div className="space-y-4"><SectionHeader icon={Facebook} title="Facebook Accounts" action={() => setOpen(!open)} actionLabel="Khai báo account" />{open && <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4 md:grid-cols-3"><Field label="Chrome Profile"><select required name="profile" className="input"><option value="">Chọn profile</option>{profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.displayName}</option>)}</select></Field><Field label="Facebook profile URL hoặc ID"><input required name="external" className="input" placeholder="https://facebook.com/profile.php?id=…" /></Field><Field label="Tên hiển thị"><input required name="name" className="input" placeholder="Tài khoản tuyển dụng chính" /></Field><p className="text-xs text-slate-500 md:col-span-3">Dán URL profile công khai hoặc ID; hệ thống tự chuẩn hóa. Không nhập mật khẩu, cookie, access token hoặc OTP.</p><label className="flex items-start gap-2 text-sm font-semibold text-slate-700 md:col-span-3"><input required type="checkbox" name="confirmed" className="mt-0.5 h-4 w-4" /><span>Tôi xác nhận đây là tài khoản đang đăng nhập trong Chrome Profile đã chọn (xác nhận thủ công V1).</span></label>{formError && <p role="alert" className="text-sm text-rose-700 md:col-span-3">{formError}</p>}<button disabled={saving} className="min-h-11 rounded-xl bg-orange-500 px-4 font-bold text-white md:col-start-3">{saving ? "Đang lưu…" : "Lưu account"}</button></form>}<CardGrid empty="Chưa khai báo Facebook account metadata.">{accounts.map((account) => <article key={account.id} className="card"><div className="flex items-start justify-between gap-3"><div><h4 className="font-black text-slate-900">{account.displayName}</h4><p className="text-xs text-slate-500">{account.externalAccountId}</p></div><Status value={account.status} /></div><p className="mt-4 text-sm text-slate-600">Profile: {profileName(account.workerProfileId)}</p>{account.lastError && <p className="mt-3 text-sm text-rose-700">{account.lastError}</p>}</article>)}</CardGrid></div>;
}

function Resources({ profiles, accounts, resources, onChanged }: { profiles: WorkerProfileResource[]; accounts: FacebookAccountResource[]; resources: SocialResource[]; onChanged: () => Promise<void> }) {
  const [selectedId, setSelectedId] = useState(""); const [saving, setSaving] = useState(false); const [checking, setChecking] = useState(false); const [formError, setFormError] = useState<string | null>(null); const [checkMessage, setCheckMessage] = useState<string | null>(null);
  const selected = useMemo(() => resources.find((item) => item.id === selectedId), [resources, selectedId]);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!selected) return; const values = new FormData(event.currentTarget); setSaving(true); setFormError(null); try { const accountId = String(values.get("account") || ""); const profileId = String(values.get("profile") || ""); if (selected.targetType.toUpperCase() === "GROUP" && (!accountId || !profileId)) throw new Error("Facebook Group bắt buộc chọn Worker Profile và Facebook Account."); await SocialResourceService.configureResource(selected.id, { facebookAccountId: accountId || null, workerProfileId: profileId || null, connectionStatus: values.get("connection") as SocialResource["connectionStatus"], permissionStatus: values.get("permission") as SocialResource["permissionStatus"], webhookStatus: values.get("webhook") as SocialResource["webhookStatus"], approvalRequired: values.get("approval") === "on", dailyLimit: Number(values.get("limit")), cooldownMinutes: Number(values.get("cooldown")), tokenExpiresAt: String(values.get("expires") || "") || null, tags: String(values.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean), active: values.get("active") === "on" }); await onChanged(); } catch (cause) { setFormError(errorText(cause)); } finally { setSaving(false); } }
  async function preflight() { if (!selected) return; setChecking(true); setFormError(null); setCheckMessage(null); try { const result = await SocialResourceService.preflightResource(selected.id); setCheckMessage(`Đã giao Worker kiểm tra quyền (${result.status}). Trạng thái sẽ tự cập nhật khi Worker hoàn tất.`); window.setTimeout(() => { void onChanged(); }, 4000); } catch (cause) { setFormError(errorText(cause)); } finally { setChecking(false); } }
  const isJoinRequired = selected?.targetType.toUpperCase() === "GROUP" && selected.permissionStatus === "JOIN_REQUIRED";
  return <div className="space-y-4"><SectionHeader icon={Boxes} title="Pages & Groups" /><div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]"><CardGrid empty="Chưa có Page/Group. Tạo target ở tab Targets trước rồi quay lại cấu hình.">{resources.map((resource) => <button type="button" key={resource.id} onClick={() => { setSelectedId(resource.id); setCheckMessage(null); }} className={`card min-h-40 text-left ${selectedId === resource.id ? "ring-2 ring-orange-400" : ""}`}><div className="flex items-start justify-between gap-3"><div><h4 className="font-black text-slate-900">{resource.name}</h4><p className="text-xs text-slate-500">{resource.targetType} · {resource.targetUrl || "chưa có URL"}</p></div>{resource.ready ? <Status value="READY" /> : <Status value={resource.connectionStatus} />}</div><div className="mt-4 flex flex-wrap gap-2"><Status value={resource.permissionStatus} />{resource.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">#{tag}</span>)}</div><p className="mt-4 text-xs text-slate-500">Tối đa {resource.dailyLimit} bài/ngày · cooldown {resource.cooldownMinutes} phút{resource.approvalRequired ? " · cần duyệt" : ""}</p></button>)}</CardGrid><aside className="rounded-2xl border border-slate-200 bg-white p-5">{selected ? <form key={selected.id} onSubmit={submit} className="space-y-3"><h4 className="font-black text-slate-900">Cấu hình {selected.name}</h4>{isJoinRequired && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><p className="font-bold">Group này chưa được tài khoản Facebook đã chọn tham gia.</p><p className="mt-1">Mở Chrome profile, tham gia Group thủ công trên Facebook, rồi bấm kiểm tra quyền. Hệ thống không tự gửi yêu cầu tham gia.</p></div>}{selected.targetType.toUpperCase() === "GROUP" && <button type="button" onClick={() => void preflight()} disabled={checking || !selected.workerProfileId} className="min-h-11 w-full rounded-xl border border-blue-200 bg-blue-50 font-bold text-blue-700 disabled:opacity-50">{checking ? "Đang giao Worker kiểm tra…" : isJoinRequired ? "Kiểm tra lại sau khi đã tham gia Group" : "Kiểm tra quyền Group bằng Worker"}</button>}{checkMessage && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">{checkMessage}</p>}<Field label="Worker Profile"><select required={selected.targetType.toUpperCase() === "GROUP"} name="profile" defaultValue={selected.workerProfileId || ""} className="input"><option value="">Không chọn</option>{profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.displayName}</option>)}</select></Field><Field label="Facebook Account"><select required={selected.targetType.toUpperCase() === "GROUP"} name="account" defaultValue={selected.facebookAccountId || ""} className="input"><option value="">Không chọn</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.displayName}</option>)}</select></Field><div className="grid grid-cols-2 gap-3"><Select name="connection" label="Kết nối" value={selected.connectionStatus} options={["UNVERIFIED","HEALTHY","DEGRADED","EXPIRED","ERROR"]} /><Select name="permission" label="Quyền đăng" value={selected.permissionStatus} options={permissionStatusOptions} /><Field label="Giới hạn/ngày"><input required className="input" name="limit" type="number" min="1" max="100" defaultValue={selected.dailyLimit} /></Field><Field label="Cooldown phút"><input required className="input" name="cooldown" type="number" min="0" max="10080" defaultValue={selected.cooldownMinutes} /></Field></div><Select name="webhook" label="Webhook" value={selected.webhookStatus} options={["NOT_APPLICABLE","PENDING","HEALTHY","ERROR"]} /><Field label="Token hết hạn (nếu có)"><input className="input" name="expires" type="datetime-local" /></Field><Field label="Tags, cách nhau bằng dấu phẩy"><input className="input" name="tags" defaultValue={selected.tags.join(", ")} /></Field><div className="flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={selected.active} /> Hoạt động</label><label className="flex items-center gap-2"><input type="checkbox" name="approval" defaultChecked={selected.approvalRequired} /> Group cần duyệt</label></div>{formError && <p role="alert" className="text-sm text-rose-700">{formError}</p>}<button disabled={saving} className="min-h-11 w-full rounded-xl bg-orange-500 font-bold text-white">{saving ? "Đang lưu…" : "Lưu cấu hình"}</button></form> : <div className="grid min-h-52 place-items-center text-center text-sm text-slate-500">Chọn một Page/Group để xem cấu hình.</div>}</aside></div></div>;
}

function Media({ assets, onChanged }: { assets: SocialMediaAsset[]; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState(false); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const values = new FormData(event.currentTarget); setSaving(true); setFormError(null); try { await SocialResourceService.createMediaAsset({ name: String(values.get("name")), assetType: values.get("type") as SocialMediaAssetType, storageKey: String(values.get("key")), mimeType: String(values.get("mime")), sizeBytes: Number(values.get("size")) }); setOpen(false); await onChanged(); } catch (cause) { setFormError(errorText(cause)); } finally { setSaving(false); } }
  return <div className="space-y-4"><SectionHeader icon={ImageIcon} title="Media Assets" action={() => setOpen(!open)} actionLabel="Thêm metadata" />{open && <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4 md:grid-cols-2"><Field label="Tên asset"><input required name="name" className="input" /></Field><Select name="type" label="Loại" value="RECRUITMENT_IMAGE" options={["LOGO","BANNER","RECRUITMENT_IMAGE"]} /><Field label="Storage key đã upload"><input required name="key" className="input" placeholder="social-assets/business-id/file.webp" /></Field><Select name="mime" label="MIME" value="image/webp" options={["image/png","image/jpeg","image/webp"]} /><Field label="Kích thước byte"><input required name="size" className="input" type="number" min="1" max="10485760" /></Field><p className="self-end text-xs text-slate-500">Màn này chỉ đăng ký metadata; chưa chọn file từ hệ điều hành và không giả báo upload thành công.</p>{formError && <p role="alert" className="text-sm text-rose-700 md:col-span-2">{formError}</p>}<button disabled={saving} className="min-h-11 rounded-xl bg-orange-500 px-4 font-bold text-white md:col-start-2">{saving ? "Đang lưu…" : "Lưu metadata"}</button></form>}<CardGrid empty="Chưa có media asset.">{assets.map((asset) => <article key={asset.id} className="card"><div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600"><ImageIcon className="h-5 w-5" /></div><div className="min-w-0"><h4 className="truncate font-black text-slate-900">{asset.name}</h4><p className="text-xs text-slate-500">{asset.assetType} · {(asset.sizeBytes / 1024).toFixed(1)} KB</p><p className="mt-3 break-all text-xs text-slate-400">{asset.storageKey}</p></div></div></article>)}</CardGrid></div>;
}

function SectionHeader({ icon: Icon, title, action, actionLabel }: { icon: typeof Cpu; title: string; action?: () => void; actionLabel?: string }) { return <div className="flex items-center justify-between gap-3"><h4 className="flex items-center gap-2 text-lg font-black text-slate-900"><Icon className="h-5 w-5 text-orange-500" />{title}</h4>{action && <button type="button" onClick={action} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white"><Plus className="h-4 w-4" />{actionLabel}</button>}</div>; }
function CardGrid({ children, empty }: { children: React.ReactNode; empty: string }) { return <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{Array.isArray(children) && children.length === 0 ? <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">{empty}</div> : children}</div>; }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-semibold text-slate-700"><span>{label}</span>{children}</label>; }
function Select({ name, label, value, options }: { name: string; label: string; value: string; options: string[] }) { return <Field label={label}><select name={name} defaultValue={value} className="input">{options.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ")}</option>)}</select></Field>; }
