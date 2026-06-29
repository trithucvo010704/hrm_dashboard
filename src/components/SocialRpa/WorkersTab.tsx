"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle, Copy, KeyRound, Loader2, MonitorCog, PlugZap, RefreshCw, ShieldOff, Wifi } from "lucide-react";
import { WorkerDeviceService } from "@/lib/services/worker-device.service";
import { PairingCodeResponse, WorkerDeviceResponse, WorkerHealth, WorkerPairStatus, WorkerProfileStatus } from "@/lib/types/social-campaign";
import SocialRpaStatCard from "./SocialRpaStatCard";

const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

function formatDate(value?: string | null) {
  if (!value) return "Chưa ghi nhận";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusClass(status: string) {
  if (status === "ONLINE") return "bg-emerald-100 text-emerald-700";
  if (status === "REVOKED") return "bg-rose-100 text-rose-700";
  return "bg-slate-100 text-slate-600";
}

export default function WorkersTab() {
  const [devices, setDevices] = useState<WorkerDeviceResponse[]>([]);
  const [localHealth, setLocalHealth] = useState<WorkerHealth | null>(null);
  const [localProfile, setLocalProfile] = useState<WorkerProfileStatus | null>(null);
  const [localPair, setLocalPair] = useState<WorkerPairStatus | null>(null);
  const [pairing, setPairing] = useState<PairingCodeResponse | null>(null);
  const [deviceLabel, setDeviceLabel] = useState("");
  const [localDeviceName, setLocalDeviceName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isPairing, setIsPairing] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [devicesResult, healthResult, profileResult, pairResult] = await Promise.allSettled([
      WorkerDeviceService.listDevices(),
      WorkerDeviceService.getLocalHealth(),
      WorkerDeviceService.getLocalProfileStatus(),
      WorkerDeviceService.getLocalPairStatus(),
    ]);

    setDevices(devicesResult.status === "fulfilled" ? devicesResult.value : []);
    setLocalHealth(healthResult.status === "fulfilled" ? healthResult.value : null);
    setLocalProfile(profileResult.status === "fulfilled" ? profileResult.value : null);
    setLocalPair(pairResult.status === "fulfilled" ? pairResult.value : null);
    if (devicesResult.status === "rejected") {
      setError(devicesResult.reason instanceof Error ? devicesResult.reason.message : "Không tải được danh sách worker.");
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = useMemo(() => {
    const online = devices.filter((device) => device.status === "ONLINE").length;
    const ready = devices.filter((device) => device.profileReady).length;
    const revoked = devices.filter((device) => device.status === "REVOKED" || device.revokedAt).length;
    return { online, ready, revoked };
  }, [devices]);

  const handleCreatePairingCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsPairing(true);
    setError(null);
    try {
      setPairing(await WorkerDeviceService.createPairingCode({ deviceLabel }));
    } catch (pairError) {
      setError(pairError instanceof Error ? pairError.message : "Không tạo được pairing code.");
    } finally {
      setIsPairing(false);
    }
  };

  const handlePairLocal = async () => {
    if (!pairing?.code) return;
    setIsPairing(true);
    setError(null);
    try {
      await WorkerDeviceService.pairLocalWorker({
        backendUrl,
        code: pairing.code,
        deviceName: localDeviceName || deviceLabel || "DATN Worker",
      });
      await refresh();
    } catch (pairError) {
      setError(pairError instanceof Error ? pairError.message : "Pair worker local thất bại.");
    } finally {
      setIsPairing(false);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      await WorkerDeviceService.connectLocalWorker();
      await refresh();
    } catch (connectError) {
      setError(connectError instanceof Error ? connectError.message : "Không kết nối được worker.");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleOpenProfile = async () => {
    setError(null);
    try {
      await WorkerDeviceService.openLocalFacebookProfile();
    } catch (profileError) {
      setError(profileError instanceof Error ? profileError.message : "Không mở được Chrome profile.");
    }
  };

  const handleRevoke = async (id: string) => {
    setError(null);
    try {
      await WorkerDeviceService.revokeDevice(id);
      await refresh();
    } catch (revokeError) {
      setError(revokeError instanceof Error ? revokeError.message : "Không thu hồi được worker.");
    }
  };

  const localOnline = localHealth?.status === 1 || localHealth?.status === "1" || localHealth?.status === "ok" || localHealth?.status === "UP";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SocialRpaStatCard icon={Wifi} label="Worker online" value={String(stats.online)} hint={`${devices.length} thiết bị đã pair`} tone="green" />
        <SocialRpaStatCard icon={CheckCircle} label="Profile ready" value={String(stats.ready)} hint="Đã có Facebook session local" tone="orange" />
        <SocialRpaStatCard icon={PlugZap} label="Local worker" value={localOnline ? "Online" : "Offline"} hint={localHealth?.message ?? "http://localhost:3000"} tone={localOnline ? "green" : "rose"} />
        <SocialRpaStatCard icon={ShieldOff} label="Revoked" value={String(stats.revoked)} hint="Thiết bị đã bị thu hồi" tone="slate" />
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white/85 p-5 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-slate-900">Pair worker EXE</h3>
              <p className="mt-1 text-sm text-slate-500">Tạo code, nhập vào worker local, sau đó kết nối backend.</p>
            </div>
            <button onClick={() => void refresh()} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#f97316] hover:text-[#f97316]">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <form onSubmit={handleCreatePairingCode} className="space-y-3">
            <input
              value={deviceLabel}
              onChange={(event) => setDeviceLabel(event.target.value)}
              placeholder="Tên gợi nhớ, ví dụ: Máy HR Hà Nội"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:ring-2 focus:ring-[#f97316]/30"
            />
            <button disabled={isPairing} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f97316] px-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-[#ea580c] disabled:opacity-60">
              {isPairing ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Tạo pairing code
            </button>
          </form>

          {pairing && (
            <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#f97316]">Pairing code</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <code className="break-all text-2xl font-black tracking-widest text-slate-900">{pairing.code}</code>
                <button onClick={() => navigator.clipboard.writeText(pairing.code)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-slate-600 shadow-sm">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs font-medium text-slate-500">Hết hạn: {formatDate(pairing.expiresAt)}</p>
              <input
                value={localDeviceName}
                onChange={(event) => setLocalDeviceName(event.target.value)}
                placeholder="Tên worker local"
                className="mt-4 h-10 w-full rounded-lg border border-orange-200 bg-white px-3 text-sm outline-none"
              />
              <button onClick={() => void handlePairLocal()} disabled={isPairing} className="mt-3 h-10 w-full rounded-lg bg-slate-900 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
                Pair worker local bằng code này
              </button>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button onClick={() => void handleOpenProfile()} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:border-[#f97316] hover:text-[#f97316]">
              Mở Chrome login FB
            </button>
            <button onClick={() => void handleConnect()} disabled={isConnecting} className="rounded-xl border border-slate-900 bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
              {isConnecting ? "Đang kết nối..." : "Connect backend"}
            </button>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
            <p className="font-bold text-slate-700">Local pair: {localPair?.paired ? "Đã pair" : "Chưa pair"}</p>
            <p className="mt-1">Profile: {localProfile?.hasCookies ? "Ready" : "Cần login Facebook"}</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white/85 shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-lg font-black text-slate-900">Worker devices</h3>
            <p className="text-sm text-slate-500">Token riêng từng thiết bị, có thể thu hồi bất kỳ lúc nào.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Thiết bị</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3">Facebook profile</th>
                  <th className="px-5 py-3">Last seen</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#f97316]" />Đang tải worker...</td></tr>
                ) : devices.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">Chưa có worker nào được pair.</td></tr>
                ) : devices.map((device) => (
                  <tr key={device.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-600"><MonitorCog className="h-5 w-5" /></div>
                        <div>
                          <p className="font-bold text-slate-800">{device.deviceName || "Worker device"}</p>
                          <p className="text-xs text-slate-500">{device.platform || "desktop"} · {device.appVersion || "dev"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(device.status)}`}>{device.status}</span></td>
                    <td className="px-5 py-4 text-sm font-medium text-slate-600">{device.profileReady ? "Ready" : device.profileMessage || "Chưa ready"}</td>
                    <td className="px-5 py-4 text-sm text-slate-500">{formatDate(device.lastSeenAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => void handleRevoke(device.id)} disabled={Boolean(device.revokedAt)} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40">
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
