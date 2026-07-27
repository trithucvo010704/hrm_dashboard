"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  SearchX,
  ShieldAlert,
} from "lucide-react";
import { ApiError } from "@/lib/api";
import { WorkerVerificationService } from "@/lib/services/worker-verification.service";
import {
  WorkerVerificationDecision,
  WorkerVerificationDetail,
  WorkerVerificationSummary,
} from "@/lib/types/worker-verification";

const decisionLabels: Record<WorkerVerificationDecision, string> = {
  POST_CONFIRMED: "Đã xác nhận bài đăng tồn tại",
  POST_NOT_FOUND: "Không tìm thấy bài đăng",
  POST_PENDING_APPROVAL: "Chuyển sang chờ HR phê duyệt",
  REPLY_CONFIRMED: "Đã xác nhận phản hồi tồn tại",
  REPLY_NOT_FOUND: "Không tìm thấy phản hồi",
};

const decisionHelp: Record<WorkerVerificationDecision, string> = {
  POST_CONFIRMED: "Ghi nhận bài đã xuất hiện trên Facebook. Hệ thống không đăng lại.",
  POST_NOT_FOUND: "Ghi nhận chưa tìm thấy bài. Hệ thống không tự động chạy lại Worker.",
  POST_PENDING_APPROVAL: "Giữ bài ở trạng thái cần HR kiểm tra/phê duyệt thêm.",
  REPLY_CONFIRMED: "Ghi nhận phản hồi đã xuất hiện trên Facebook. Hệ thống không gửi lại.",
  REPLY_NOT_FOUND: "Ghi nhận chưa tìm thấy phản hồi. Hệ thống không tự động gửi lại.",
};

function formatDate(value?: string | null) {
  if (!value) return "Chưa có";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function errorMessage(error: unknown, action: "list" | "detail" | "resolve") {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
    if (error.status === 403) return "Bạn không có quyền xử lý yêu cầu xác minh Worker.";
    if (error.status === 404) return action === "list"
      ? "Endpoint xác minh Worker chưa sẵn sàng."
      : "Yêu cầu xác minh không còn tồn tại.";
    if (error.status === 409) return "Trạng thái đã thay đổi ở nơi khác. Dữ liệu sẽ được tải lại.";
    return error.message;
  }
  return error instanceof Error ? error.message : "Không thể tải dữ liệu xác minh Worker.";
}

function decisionsFor(detail: WorkerVerificationDetail | null): WorkerVerificationDecision[] {
  if (detail?.jobType === "FACEBOOK_COMMENT_REPLY") {
    return ["REPLY_CONFIRMED", "REPLY_NOT_FOUND"];
  }
  return ["POST_CONFIRMED", "POST_NOT_FOUND", "POST_PENDING_APPROVAL"];
}

function statusTone(status: string) {
  if (status === "RESOLVED") return "bg-emerald-100 text-emerald-700";
  return "bg-amber-100 text-amber-800";
}

export default function WorkerVerificationsTab() {
  const [items, setItems] = useState<WorkerVerificationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<WorkerVerificationDetail | null>(null);
  const [decision, setDecision] = useState<WorkerVerificationDecision | "">("");
  const [note, setNote] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadList = useCallback(async (preferredId?: string | null) => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const nextItems = await WorkerVerificationService.list();
      setItems(nextItems);
      setSelectedId((current) => {
        const candidate = preferredId ?? current;
        if (candidate && nextItems.some((item) => item.id === candidate)) return candidate;
        return nextItems.find((item) => item.status === "PENDING")?.id ?? nextItems[0]?.id ?? null;
      });
    } catch (error) {
      setItems([]);
      setSelectedId(null);
      setListError(errorMessage(error, "list"));
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  const loadDetail = useCallback(async (id: string) => {
    setIsLoadingDetail(true);
    setDetailError(null);
    setNotice(null);
    try {
      const nextDetail = await WorkerVerificationService.getById(id);
      setDetail(nextDetail);
      setDecision("");
      setNote("");
      setAcknowledged(false);
    } catch (error) {
      setDetail(null);
      setDetailError(errorMessage(error, "detail"));
      if (error instanceof ApiError && error.status === 404) {
        await loadList(null);
      }
    } finally {
      setIsLoadingDetail(false);
    }
  }, [loadList]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    void loadDetail(selectedId);
  }, [loadDetail, selectedId]);

  const availableDecisions = useMemo(() => decisionsFor(detail), [detail]);
  const pendingCount = items.filter((item) => item.status === "PENDING").length;

  const resolveVerification = async () => {
    if (!detail || !decision || !acknowledged || detail.status !== "PENDING") return;
    setIsResolving(true);
    setDetailError(null);
    setNotice(null);
    try {
      const resolved = await WorkerVerificationService.resolve(detail.id, {
        decision,
        note: note.trim() || undefined,
      });
      setDetail(resolved);
      setNotice("Đã ghi nhận quyết định của HR. Không có lệnh tự động chạy lại Worker.");
      setDecision("");
      setNote("");
      setAcknowledged(false);
      await loadList(resolved.id);
    } catch (error) {
      setDetailError(errorMessage(error, "resolve"));
      if (error instanceof ApiError && [404, 409].includes(error.status ?? 0)) {
        await loadList(detail.id);
        if (error.status === 409) await loadDetail(detail.id);
      }
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
          <div>
            <h3 className="font-black">Cần con người xác minh thao tác ngoài hệ thống</h3>
            <p className="mt-1 text-sm font-medium leading-6 text-amber-900/80">
              Worker có thể đã đăng bài hoặc gửi phản hồi trước khi mất kết nối. Mọi quyết định ở đây
              chỉ ghi nhận kết quả HR đã kiểm tra; hệ thống không tự động đăng hoặc gửi lại.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.2fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h3 className="font-black text-slate-900">Hàng đợi xác minh</h3>
              <p className="mt-1 text-sm text-slate-500">{pendingCount} mục đang chờ HR</p>
            </div>
            <button
              type="button"
              onClick={() => void loadList(selectedId)}
              disabled={isLoadingList}
              aria-label="Làm mới hàng đợi xác minh"
              className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:border-orange-300 hover:text-orange-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isLoadingList ? "animate-spin" : ""}`} />
            </button>
          </header>

          {listError && (
            <div role="alert" className="m-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
              {listError}
            </div>
          )}

          <div className="max-h-[680px] divide-y divide-slate-100 overflow-y-auto">
            {isLoadingList ? (
              <div className="px-5 py-16 text-center text-sm text-slate-500">
                <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-orange-600" />
                Đang tải yêu cầu xác minh…
              </div>
            ) : items.length === 0 && !listError ? (
              <div className="px-5 py-16 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
                <p className="mt-3 font-bold text-slate-700">Không có thao tác nào cần xác minh.</p>
              </div>
            ) : items.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                aria-pressed={selectedId === item.id}
                className={`w-full px-5 py-4 text-left transition ${
                  selectedId === item.id ? "bg-orange-50" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-black text-slate-900">
                      {item.campaignName || item.targetName || "Thao tác Facebook"}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {item.jobType === "FACEBOOK_POST" ? "Đăng bài" : "Phản hồi bình luận"} · {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black ${statusTone(item.status)}`}>
                    {item.status === "PENDING" ? "Cần xác minh" : "Đã xử lý"}
                  </span>
                </div>
                <p className="mt-2 truncate font-mono text-[11px] text-slate-400">Job {item.workerJobId}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="min-h-[520px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          {!selectedId ? (
            <div className="grid min-h-[460px] place-items-center text-center text-slate-500">
              <div><SearchX className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-3 font-semibold">Chọn một yêu cầu để xem chi tiết.</p></div>
            </div>
          ) : isLoadingDetail ? (
            <div className="grid min-h-[460px] place-items-center text-sm text-slate-500">
              <div><Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-orange-600" />Đang tải chi tiết…</div>
            </div>
          ) : detailError && !detail ? (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{detailError}</div>
          ) : detail ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-600">Worker verification</p>
                  <h3 className="mt-1 text-xl font-black text-slate-900">{detail.campaignName || detail.targetName || "Thao tác Facebook"}</h3>
                  <p className="mt-1 text-sm text-slate-500">Tạo lúc {formatDate(detail.createdAt)}</p>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-xs font-black ${statusTone(detail.status)}`}>
                  {detail.status === "PENDING" ? "Cần xác minh" : "Đã xử lý"}
                </span>
              </div>

              {detailError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{detailError}</div>}
              {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{notice}</div>}

              <dl className="grid gap-3 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-2">
                <div><dt className="text-xs font-bold uppercase text-slate-500">Loại thao tác</dt><dd className="mt-1 font-bold text-slate-900">{detail.jobType === "FACEBOOK_POST" ? "Đăng bài Facebook" : "Phản hồi bình luận Facebook"}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-slate-500">Worker job</dt><dd className="mt-1 break-all font-mono text-xs text-slate-700">{detail.workerJobId} · {detail.workerJobStatus}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-slate-500">Kênh đích</dt><dd className="mt-1 font-bold text-slate-900">{detail.targetName || "Chưa có tên kênh"}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-slate-500">Kết quả hiện tại</dt><dd className="mt-1 font-bold text-slate-900">{detail.decision ? decisionLabels[detail.decision] : "Chưa có quyết định"}</dd></div>
              </dl>

              {(detail.targetUrl || detail.externalUrl) && (
                <div className="flex flex-wrap gap-3">
                  {detail.targetUrl && <a href={detail.targetUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:border-orange-300"><ExternalLink className="h-4 w-4" />Mở kênh đích</a>}
                  {detail.externalUrl && <a href={detail.externalUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-700"><ExternalLink className="h-4 w-4" />Mở nội dung đã ghi nhận</a>}
                </div>
              )}

              {detail.content && <div><p className="text-xs font-bold uppercase text-slate-500">Nội dung cần đối chiếu</p><div className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{detail.content}</div></div>}
              {detail.lastError && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Lý do cần xác minh:</strong> {detail.lastError}</div>}

              {detail.status === "PENDING" ? (
                <div className="space-y-4 border-t border-slate-200 pt-5">
                  <div>
                    <h4 className="font-black text-slate-900">Quyết định của HR</h4>
                    <p className="mt-1 text-sm text-slate-500">Chỉ chọn sau khi đã mở Facebook và kiểm tra đúng nội dung, kênh đích.</p>
                  </div>
                  <div className="grid gap-3">
                    {availableDecisions.map((value) => (
                      <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${decision === value ? "border-orange-500 bg-orange-50" : "border-slate-200"}`}>
                        <input type="radio" name="verification-decision" value={value} checked={decision === value} onChange={() => setDecision(value)} className="mt-1 h-4 w-4 accent-orange-600" />
                        <span><span className="block font-bold text-slate-900">{decisionLabels[value]}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{decisionHelp[value]}</span></span>
                      </label>
                    ))}
                  </div>
                  <label className="block text-sm font-bold text-slate-700">Ghi chú kiểm tra <span className="font-medium text-slate-400">(không bắt buộc)</span><textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={2000} rows={3} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium leading-6" /></label>
                  <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-950">
                    <input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-orange-600" />
                    Tôi đã kiểm tra thao tác ngoài hệ thống và hiểu rằng quyết định này không tự động đăng hoặc gửi lại trên Facebook.
                  </label>
                  <button type="button" onClick={() => void resolveVerification()} disabled={!decision || !acknowledged || isResolving} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-black text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">
                    {isResolving ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
                    Ghi nhận quyết định
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <p className="font-black">{detail.decision ? decisionLabels[detail.decision] : "Yêu cầu đã được xử lý"}</p>
                  <p className="mt-1">Xử lý lúc {formatDate(detail.resolvedAt)}</p>
                  {detail.resolutionNote && <p className="mt-2 whitespace-pre-wrap">{detail.resolutionNote}</p>}
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
