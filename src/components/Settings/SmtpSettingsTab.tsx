"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  Circle,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  Mail,
  RefreshCw,
  Save,
  Send,
  Server,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/contexts/AuthContext";
import { SmtpService } from "@/lib/services/smtp.service";
import type {
  SaveSmtpConfigurationRequest,
  SmtpConfiguration,
  SmtpConfigurationStatus,
  SmtpSecurityMode,
} from "@/lib/types/smtp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/UI/dialog";

type SmtpFormState = {
  host: string;
  port: string;
  securityMode: SmtpSecurityMode;
  username: string;
  password: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
};

type FieldErrors = Partial<Record<keyof SmtpFormState, string>>;

type TestDialogSnapshot = {
  revision: number;
  fromName: string;
  fromEmail: string;
  adminEmail: string;
};

type SmtpProvider = "GOOGLE" | "MICROSOFT_365" | "ZOHO" | "CUSTOM";

type ProviderPreset = {
  id: SmtpProvider;
  label: string;
  description: string;
  host?: string;
  port?: string;
  securityMode?: SmtpSecurityMode;
  helpUrl?: string;
  helpLabel?: string;
  warning?: string;
};

const PROVIDERS: ProviderPreset[] = [
  {
    id: "GOOGLE",
    label: "Gmail / Google Workspace",
    description: "Dùng App Password khi tài khoản đã bật xác minh hai bước.",
    host: "smtp.gmail.com",
    port: "587",
    securityMode: "STARTTLS",
    helpUrl: "https://support.google.com/accounts/answer/185833?hl=vi",
    helpLabel: "Tạo App Password",
  },
  {
    id: "MICROSOFT_365",
    label: "Microsoft 365",
    description: "Dùng mailbox đã được quản trị viên cho phép SMTP AUTH.",
    host: "smtp.office365.com",
    port: "587",
    securityMode: "STARTTLS",
    helpUrl:
      "https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission",
    helpLabel: "Bật SMTP AUTH",
    warning: "Một số tenant Microsoft chặn đăng nhập bằng password; OAuth sẽ thuộc Version 2.",
  },
  {
    id: "ZOHO",
    label: "Zoho Mail",
    description: "Dùng mật khẩu ứng dụng nếu tài khoản đã bật xác thực hai lớp.",
    host: "smtp.zoho.com",
    port: "587",
    securityMode: "STARTTLS",
    helpUrl: "https://www.zoho.com/mail/help/zoho-smtp.html",
    helpLabel: "Xem hướng dẫn Zoho SMTP",
  },
  {
    id: "CUSTOM",
    label: "SMTP tùy chỉnh",
    description: "Tự nhập host, port 465/587 và chế độ bảo mật do nhà cung cấp cấp.",
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_FORM: SmtpFormState = {
  host: "",
  port: "587",
  securityMode: "STARTTLS",
  username: "",
  password: "",
  fromName: "",
  fromEmail: "",
  replyTo: "",
};

const STATUS_META: Record<
  SmtpConfigurationStatus,
  { label: string; description: string; className: string; icon: React.ElementType }
> = {
  NOT_CONFIGURED: {
    label: "Chưa cấu hình",
    description: "Doanh nghiệp chưa có tài khoản SMTP để gửi email tuyển dụng.",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: Circle,
  },
  UNVERIFIED: {
    label: "Chưa kiểm tra",
    description:
      "Đã lưu nhưng chưa được phép gửi email nghiệp vụ. Hãy gửi email kiểm tra để xác nhận.",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    icon: ShieldAlert,
  },
  READY: {
    label: "Sẵn sàng",
    description: "SMTP đã gửi thử thành công và sẵn sàng sử dụng.",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: ShieldCheck,
  },
  DISABLED: {
    label: "Đã vô hiệu hóa",
    description:
      "Email nghiệp vụ đang dừng. Hệ thống không sử dụng SMTP từ VPS để gửi thay.",
    className: "border-slate-300 bg-slate-100 text-slate-700",
    icon: Ban,
  },
};

const LIFECYCLE: Array<{ status: SmtpConfigurationStatus; label: string }> = [
  { status: "NOT_CONFIGURED", label: "Chưa cấu hình" },
  { status: "UNVERIFIED", label: "Chưa kiểm tra" },
  { status: "READY", label: "Sẵn sàng" },
  { status: "DISABLED", label: "Đã vô hiệu hóa" },
];

function toForm(configuration: SmtpConfiguration): SmtpFormState {
  return {
    host: configuration.host ?? "",
    port: configuration.port?.toString() ?? "587",
    securityMode: configuration.securityMode ?? "STARTTLS",
    username: configuration.username ?? "",
    password: "",
    fromName: configuration.fromName ?? "",
    fromEmail: configuration.fromEmail ?? "",
    replyTo: configuration.replyTo ?? "",
  };
}

function inferProvider(configuration: SmtpConfiguration): SmtpProvider {
  const host = configuration.host?.trim().toLowerCase();
  if (host === "smtp.gmail.com") return "GOOGLE";
  if (host === "smtp.office365.com") return "MICROSOFT_365";
  if (host === "smtp.zoho.com") return "ZOHO";
  return "CUSTOM";
}

function formatDateTime(value: string | null) {
  if (!value) return "Chưa có";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getErrorMessage(reason: unknown, fallback: string) {
  if (reason instanceof ApiError && reason.message.trim()) return reason.message;
  return fallback;
}

function getSmtpFailureCode(reason: unknown) {
  if (!(reason instanceof ApiError) || !reason.data || typeof reason.data !== "object") {
    return null;
  }
  const errorCode = (reason.data as { errorCode?: unknown }).errorCode;
  return typeof errorCode === "string" ? errorCode : null;
}

function testFailureMessage(configuration: SmtpConfiguration) {
  if (testFailureCode(configuration) === "SMTP_TRANSPORT_DISABLED") {
    return "Hệ thống chưa bật chức năng gửi email. Cấu hình SMTP đã được lưu nhưng chưa thể kiểm tra.";
  }
  return configuration.lastTestMessage;
}

function testFailureCode(configuration: SmtpConfiguration) {
  if (
    configuration.lastTestErrorCode === "SMTP_CONFIGURATION_INVALID" &&
    configuration.lastTestMessage === "SMTP transport đang bị vô hiệu hóa"
  ) {
    return "SMTP_TRANSPORT_DISABLED";
  }
  return configuration.lastTestErrorCode;
}

function validate(form: SmtpFormState, passwordConfigured: boolean): FieldErrors {
  const errors: FieldErrors = {};
  const host = form.host.trim();
  const port = Number(form.port);

  if (!host) {
    errors.host = "Vui lòng nhập SMTP host.";
  } else if (
    host.length > 255 ||
    host.includes("://") ||
    /[/?#\s]/.test(host)
  ) {
    errors.host = "Host không được chứa scheme, path hoặc khoảng trắng.";
  }

  if (!form.port.trim() || !Number.isInteger(port) || port < 1 || port > 65535) {
    errors.port = "Port phải là số nguyên từ 1 đến 65535.";
  }
  if (!form.username.trim()) errors.username = "Vui lòng nhập username SMTP.";
  if (form.username.trim().length > 320) errors.username = "Username tối đa 320 ký tự.";
  if (!passwordConfigured && !form.password.trim()) {
    errors.password = "Cấu hình mới bắt buộc có password/app password.";
  }
  if (!form.fromName.trim()) errors.fromName = "Vui lòng nhập tên người gửi.";
  if (form.fromName.trim().length > 255) errors.fromName = "Tên người gửi tối đa 255 ký tự.";
  if (!EMAIL_PATTERN.test(form.fromEmail.trim()) || form.fromEmail.trim().length > 320) {
    errors.fromEmail = "Email người gửi không hợp lệ.";
  }
  if (!EMAIL_PATTERN.test(form.replyTo.trim()) || form.replyTo.trim().length > 320) {
    errors.replyTo = "Reply-To không hợp lệ.";
  }
  return errors;
}

function LoadingState() {
  return (
    <div className="space-y-5" aria-label="Đang tải cấu hình SMTP" aria-busy="true">
      <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}

function Lifecycle({ current }: { current: SmtpConfigurationStatus }) {
  return (
    <ol
      className="grid gap-2 rounded-2xl border border-slate-200 bg-white/75 p-3 sm:grid-cols-4"
      aria-label="Vòng đời cấu hình SMTP"
    >
      {LIFECYCLE.map((item, index) => {
        const active = item.status === current;
        return (
          <li
            key={item.status}
            aria-current={active ? "step" : undefined}
            className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
              active
                ? "bg-orange-50 text-orange-700 ring-1 ring-orange-200"
                : "text-slate-500"
            }`}
          >
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] ${
                active ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              {index + 1}
            </span>
            {item.label}
          </li>
        );
      })}
    </ol>
  );
}

export default function SmtpSettingsTab() {
  const { user, isAdmin } = useAuth();
  const [configuration, setConfiguration] = useState<SmtpConfiguration | null>(null);
  const [form, setForm] = useState<SmtpFormState>(EMPTY_FORM);
  const [provider, setProvider] = useState<SmtpProvider>("CUSTOM");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [revisionConflict, setRevisionConflict] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [testDialogSnapshot, setTestDialogSnapshot] =
    useState<TestDialogSnapshot | null>(null);
  const [testRecipient, setTestRecipient] = useState("");
  const [testRecipientError, setTestRecipientError] = useState<string | null>(null);
  const [disableDialogOpen, setDisableDialogOpen] = useState(false);

  const loadConfiguration = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const response = await SmtpService.getConfiguration();
      setConfiguration(response);
      setForm(toForm(response));
      setProvider(inferProvider(response));
      setRevisionConflict(false);
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 403) {
        setLoadError("FORBIDDEN");
      } else {
        setLoadError(
          getErrorMessage(reason, "Không tải được cấu hình SMTP. Vui lòng thử lại."),
        );
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadConfiguration();
  }, [loadConfiguration]);

  useEffect(() => {
    if (
      !configuration ||
      !testDialogOpen ||
      !testDialogSnapshot ||
      testing
    ) {
      return;
    }
    const snapshotIsStale =
      configuration.revision !== testDialogSnapshot.revision ||
      configuration.status === "DISABLED" ||
      (configuration.fromName ?? "") !== testDialogSnapshot.fromName ||
      (configuration.fromEmail ?? "") !== testDialogSnapshot.fromEmail ||
      (user?.email ?? "") !== testDialogSnapshot.adminEmail;
    if (snapshotIsStale) {
      setTestDialogOpen(false);
      setTestDialogSnapshot(null);
      setRevisionConflict(true);
      setActionError(
        "Cấu hình SMTP đã thay đổi khi hộp xác nhận đang mở. Hãy tải lại trước khi gửi.",
      );
    }
  }, [
    configuration,
    testDialogOpen,
    testDialogSnapshot,
    testing,
    user?.email,
  ]);

  const updateField = (field: keyof SmtpFormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setActionError(null);
    setRevisionConflict(false);
    setNotice(null);
  };

  const selectProvider = (nextProvider: SmtpProvider) => {
    setProvider(nextProvider);
    const preset = PROVIDERS.find((item) => item.id === nextProvider);
    if (preset?.host && preset.port && preset.securityMode) {
      setForm((current) => {
        const accountEmail = current.username.trim() || user?.email || "";
        return {
          ...current,
          host: preset.host ?? current.host,
          port: preset.port ?? current.port,
          securityMode: preset.securityMode ?? current.securityMode,
          username: accountEmail,
          fromEmail: current.fromEmail.trim() || accountEmail,
          replyTo: current.replyTo.trim() || current.fromEmail.trim() || accountEmail,
        };
      });
    }
    setFieldErrors({});
    setActionError(null);
    setRevisionConflict(false);
    setNotice(null);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!configuration || saving || testing || disabling) return;

    const errors = validate(form, configuration.passwordConfigured);
    setFieldErrors(errors);
    setActionError(null);
    setNotice(null);
    if (Object.keys(errors).length > 0) return;

    const request: SaveSmtpConfigurationRequest = {
      host: form.host.trim(),
      port: Number(form.port),
      securityMode: form.securityMode,
      username: form.username.trim(),
      fromName: form.fromName.trim(),
      fromEmail: form.fromEmail.trim(),
      replyTo: form.replyTo.trim(),
    };
    if (form.password.trim()) request.password = form.password;

    setSaving(true);
    try {
      const response = await SmtpService.saveConfiguration(request);
      setConfiguration(response);
      setForm(toForm(response));
      setProvider(inferProvider(response));
      setNotice(
        response.status === "READY"
          ? "Đã lưu cấu hình SMTP."
          : "Đã lưu cấu hình. Hãy gửi email kiểm tra để kích hoạt gửi email nghiệp vụ.",
      );
    } catch (reason) {
      setActionError(
        getErrorMessage(reason, "Không lưu được cấu hình SMTP. Vui lòng kiểm tra lại."),
      );
    } finally {
      setSaving(false);
    }
  };

  const closeTestDialog = () => {
    if (testing) return;
    setTestDialogOpen(false);
    setTestDialogSnapshot(null);
    setTestRecipient("");
    setTestRecipientError(null);
  };

  const openTestDialog = () => {
    if (
      !configuration?.configured ||
      configuration.status === "DISABLED" ||
      typeof configuration.revision !== "number" ||
      !user?.email
    ) {
      return;
    }
    setTestDialogSnapshot({
      revision: configuration.revision,
      fromName: configuration.fromName ?? "",
      fromEmail: configuration.fromEmail ?? "",
      adminEmail: user.email,
    });
    setTestRecipient(user.email);
    setTestRecipientError(null);
    setTestDialogOpen(true);
  };

  const handleTestEmail = async () => {
    const snapshot = testDialogSnapshot;
    if (
      !configuration?.configured ||
      !snapshot ||
      testing ||
      saving ||
      disabling
    ) {
      return;
    }
    const recipient = testRecipient.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(recipient) || recipient.length > 320) {
      setTestRecipientError("Vui lòng nhập địa chỉ email nhận kiểm tra hợp lệ.");
      return;
    }
    setTesting(true);
    setActionError(null);
    setRevisionConflict(false);
    setNotice(null);
    try {
      const result = await SmtpService.testEmail(snapshot.revision, recipient);
      setTestDialogOpen(false);
      setTestDialogSnapshot(null);
      setNotice(`Đã gửi email kiểm tra tới ${result.recipient}. SMTP hiện đã sẵn sàng.`);
      setConfiguration((current) =>
        current
          ? {
              ...current,
              revision: null,
              status: "READY",
              lastTestAt: result.sentAt,
              lastTestStatus: "SUCCESS",
              lastTestRecipient: result.recipient,
              lastTestErrorCode: null,
              lastTestMessage: null,
            }
          : current,
      );
      try {
        const refreshed = await SmtpService.getConfiguration();
        setConfiguration(refreshed);
        setForm(toForm(refreshed));
      } catch {
        // The send command already succeeded. Never invite a duplicate send because refresh failed.
      }
    } catch (reason) {
      setTestDialogOpen(false);
      setTestDialogSnapshot(null);
      if (reason instanceof ApiError && reason.status === 409) {
        setRevisionConflict(true);
        setActionError(
          "Cấu hình SMTP đã thay đổi. Hãy tải lại cấu hình và kiểm tra trước khi gửi lại.",
        );
      } else {
        const failureCode = getSmtpFailureCode(reason);
        setActionError(
          failureCode === "SMTP_TRANSPORT_DISABLED"
            ? "Hệ thống chưa bật chức năng gửi email. Cấu hình SMTP đã được lưu nhưng chưa thể kiểm tra."
            : getErrorMessage(
                reason,
                "Không gửi được email kiểm tra. Cấu hình vẫn ở trạng thái chưa kiểm tra.",
              ),
        );
        try {
          const refreshed = await SmtpService.getConfiguration();
          setConfiguration(refreshed);
          setForm(toForm(refreshed));
        } catch {
          // Preserve the provider error; a later manual load can refresh the full state.
        }
      }
    } finally {
      setTesting(false);
    }
  };

  const handleDisable = async () => {
    if (!configuration?.configured || disabling || saving || testing) return;
    setDisabling(true);
    setActionError(null);
    setRevisionConflict(false);
    setNotice(null);
    try {
      const response = await SmtpService.disableConfiguration();
      setConfiguration(response);
      setForm(toForm(response));
      setDisableDialogOpen(false);
      setNotice("Đã vô hiệu hóa email gửi đi. Hệ thống sẽ không dùng SMTP VPS để gửi thay.");
    } catch (reason) {
      setDisableDialogOpen(false);
      setActionError(
        getErrorMessage(reason, "Không thể vô hiệu hóa cấu hình SMTP. Vui lòng thử lại."),
      );
    } finally {
      setDisabling(false);
    }
  };

  if (!isAdmin || loadError === "FORBIDDEN") {
    return (
      <div className="grid min-h-[460px] place-items-center">
        <div className="max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-700" />
          <h3 className="mt-4 text-xl font-black text-slate-900">
            Bạn không có quyền quản lý email gửi đi
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Chỉ ADMIN của doanh nghiệp được xem và thay đổi cấu hình SMTP.
          </p>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingState />;

  if (loadError || !configuration) {
    return (
      <div className="grid min-h-[460px] place-items-center">
        <div className="max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-700" />
          <h3 className="mt-4 text-xl font-black text-slate-900">
            Không tải được cấu hình SMTP
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadConfiguration()}
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
          >
            <RefreshCw className="h-4 w-4" />
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const meta = STATUS_META[configuration.status];
  const StatusIcon = meta.icon;
  const busy = saving || testing || disabling;
  const hasUnsavedChanges =
    form.host.trim() !== (configuration.host ?? "") ||
    form.port !== (configuration.port?.toString() ?? "587") ||
    form.securityMode !== (configuration.securityMode ?? "STARTTLS") ||
    form.username.trim() !== (configuration.username ?? "") ||
    Boolean(form.password) ||
    form.fromName.trim() !== (configuration.fromName ?? "") ||
    form.fromEmail.trim() !== (configuration.fromEmail ?? "") ||
    form.replyTo.trim() !== (configuration.replyTo ?? "");
  const canTest =
    configuration.configured &&
    configuration.status !== "DISABLED" &&
    typeof configuration.revision === "number" &&
    !hasUnsavedChanges;
  const selectedProvider = PROVIDERS.find((item) => item.id === provider) ?? PROVIDERS[3];
  const providerFieldsLocked = provider !== "CUSTOM";

  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-600 ring-1 ring-orange-100">
              <Mail className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-2xl font-black tracking-tight text-slate-950">
                Email gửi đi
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                Cấu hình tài khoản SMTP dùng để gửi email tuyển dụng của doanh nghiệp.
              </p>
            </div>
          </div>
          <span
            className={`inline-flex min-h-9 w-fit items-center gap-2 rounded-full border px-3 text-sm font-bold ${meta.className}`}
          >
            <StatusIcon className="h-4 w-4" />
            {meta.label}
          </span>
        </header>

        <div
          className={`rounded-2xl border p-4 ${meta.className}`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <StatusIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-black">{meta.label}</p>
              <p className="mt-1 text-sm leading-6">{meta.description}</p>
              {configuration.status !== "READY" && (
                <p className="mt-1 text-xs font-semibold">
                  Chỉ cấu hình Sẵn sàng mới được dùng; hệ thống không fallback SMTP từ VPS.
                </p>
              )}
            </div>
          </div>
        </div>

        <Lifecycle current={configuration.status} />

        {notice && (
          <div
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800"
            role="status"
            aria-live="polite"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-sm font-semibold leading-6">{notice}</p>
          </div>
        )}

        {actionError && (
          <div
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-black">Thao tác chưa thành công</p>
              <p className="mt-1 text-sm leading-6">{actionError}</p>
              {revisionConflict && (
                <button
                  type="button"
                  onClick={() => void loadConfiguration()}
                  className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 text-xs font-black text-rose-800 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Tải lại cấu hình
                </button>
              )}
            </div>
          </div>
        )}

        {configuration.lastTestStatus === "FAILED" && configuration.lastTestMessage && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <p className="text-sm font-black">Lần kiểm tra gần nhất thất bại</p>
            <p className="mt-1 text-sm leading-6">{testFailureMessage(configuration)}</p>
            {testFailureCode(configuration) && (
              <p className="mt-2 text-xs font-bold text-amber-700">
                Mã lỗi: {testFailureCode(configuration)}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSave} noValidate className="space-y-6">
          <fieldset className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
            <legend className="px-1 text-base font-black text-slate-900">
              Nhà cung cấp email
            </legend>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Chọn nhà cung cấp để hệ thống tự điền host, port và bảo mật kết nối.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {PROVIDERS.map((item) => (
                <label
                  key={item.id}
                  className={`cursor-pointer rounded-xl border p-4 transition ${
                    provider === item.id
                      ? "border-orange-400 bg-orange-50 ring-2 ring-orange-100"
                      : "border-slate-200 bg-white hover:border-orange-200"
                  }`}
                >
                  <span className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="smtp-provider"
                      value={item.id}
                      checked={provider === item.id}
                      onChange={() => selectProvider(item.id)}
                      className="mt-1 h-4 w-4 accent-orange-500"
                    />
                    <span>
                      <strong className="block text-sm text-slate-900">{item.label}</strong>
                      <span className="mt-1 block text-xs leading-5 text-slate-500">
                        {item.description}
                      </span>
                    </span>
                  </span>
                </label>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-black">{selectedProvider.label}</p>
                {selectedProvider.warning && (
                  <p className="mt-1 text-xs leading-5">{selectedProvider.warning}</p>
                )}
              </div>
              {selectedProvider.helpUrl && (
                <a
                  href={selectedProvider.helpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-300 bg-white px-4 text-xs font-black text-blue-800 hover:bg-blue-100"
                >
                  {selectedProvider.helpLabel}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </fieldset>

          <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <Server className="h-5 w-5 text-orange-600" />
                <h4 className="font-black text-slate-900">Máy chủ SMTP</h4>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="smtp-host"
                  label="SMTP host"
                  error={fieldErrors.host}
                  className="sm:col-span-2"
                >
                  <input
                    id="smtp-host"
                    value={form.host}
                    onChange={(event) => updateField("host", event.target.value)}
                    disabled={providerFieldsLocked}
                    maxLength={255}
                    autoComplete="off"
                    aria-invalid={Boolean(fieldErrors.host)}
                    aria-describedby={fieldErrors.host ? "smtp-host-error" : undefined}
                    placeholder="smtp.example.com"
                    className={`${inputClass(Boolean(fieldErrors.host))} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600`}
                  />
                  {providerFieldsLocked && (
                    <p className="mt-2 text-xs text-slate-500">
                      Được tự điền theo preset. Chọn SMTP tùy chỉnh để sửa.
                    </p>
                  )}
                </Field>
                <Field id="smtp-port" label="Port" error={fieldErrors.port}>
                  <input
                    id="smtp-port"
                    type="number"
                    min={1}
                    max={65535}
                    inputMode="numeric"
                    value={form.port}
                    onChange={(event) => updateField("port", event.target.value)}
                    disabled={providerFieldsLocked}
                    aria-invalid={Boolean(fieldErrors.port)}
                    aria-describedby={fieldErrors.port ? "smtp-port-error" : undefined}
                    className={`${inputClass(Boolean(fieldErrors.port))} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600`}
                  />
                </Field>
                <Field id="smtp-security" label="Bảo mật kết nối">
                  <select
                    id="smtp-security"
                    value={form.securityMode}
                    disabled={providerFieldsLocked}
                    onChange={(event) =>
                      updateField("securityMode", event.target.value as SmtpSecurityMode)
                    }
                    className={`${inputClass(false)} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600`}
                  >
                    <option value="STARTTLS">STARTTLS</option>
                    <option value="SSL_TLS">SSL/TLS</option>
                  </select>
                </Field>
                <Field
                  id="smtp-username"
                  label="Username"
                  error={fieldErrors.username}
                  className="sm:col-span-2"
                >
                  <input
                    id="smtp-username"
                    value={form.username}
                    onChange={(event) => updateField("username", event.target.value)}
                    maxLength={320}
                    autoComplete="username"
                    aria-invalid={Boolean(fieldErrors.username)}
                    aria-describedby={
                      fieldErrors.username ? "smtp-username-error" : undefined
                    }
                    placeholder="mailer@example.com"
                    className={inputClass(Boolean(fieldErrors.username))}
                  />
                </Field>
                <Field
                  id="smtp-password"
                  label="Password/App password"
                  error={fieldErrors.password}
                  className="sm:col-span-2"
                >
                  <input
                    id="smtp-password"
                    type="password"
                    value={form.password}
                    onChange={(event) => updateField("password", event.target.value)}
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password
                        ? "smtp-password-error smtp-password-help"
                        : "smtp-password-help"
                    }
                    placeholder={
                      configuration.passwordConfigured
                        ? "Nhập password mới nếu muốn thay đổi"
                        : "Nhập password/app password"
                    }
                    className={inputClass(Boolean(fieldErrors.password))}
                  />
                  <div id="smtp-password-help" className="mt-2 space-y-1">
                    {configuration.passwordConfigured && (
                      <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        <Check className="h-3.5 w-3.5" />
                        Password đã được cấu hình.
                      </p>
                    )}
                    <p className="text-xs leading-5 text-slate-500">
                      {configuration.passwordConfigured
                        ? "Để trống nếu không muốn thay đổi password hiện tại."
                        : "Password được gửi một chiều để Backend mã hóa và không thể xem lại."}
                    </p>
                  </div>
                </Field>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-orange-600" />
                <h4 className="font-black text-slate-900">Danh tính người gửi</h4>
              </div>
              <div className="space-y-5">
                <Field id="smtp-from-name" label="Tên người gửi" error={fieldErrors.fromName}>
                  <input
                    id="smtp-from-name"
                    value={form.fromName}
                    onChange={(event) => updateField("fromName", event.target.value)}
                    maxLength={255}
                    autoComplete="organization"
                    aria-invalid={Boolean(fieldErrors.fromName)}
                    aria-describedby={
                      fieldErrors.fromName ? "smtp-from-name-error" : undefined
                    }
                    placeholder="VTT Careers Recruitment"
                    className={inputClass(Boolean(fieldErrors.fromName))}
                  />
                </Field>
                <Field id="smtp-from-email" label="Email người gửi" error={fieldErrors.fromEmail}>
                  <input
                    id="smtp-from-email"
                    type="email"
                    value={form.fromEmail}
                    onChange={(event) => updateField("fromEmail", event.target.value)}
                    maxLength={320}
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors.fromEmail)}
                    aria-describedby={
                      fieldErrors.fromEmail
                        ? "smtp-from-email-error smtp-from-email-help"
                        : "smtp-from-email-help"
                    }
                    placeholder="careers@example.com"
                    className={inputClass(Boolean(fieldErrors.fromEmail))}
                  />
                  <p id="smtp-from-email-help" className="mt-2 text-xs leading-5 text-slate-500">
                    Có thể khác username khi provider SMTP chấp nhận địa chỉ alias này.
                  </p>
                </Field>
                <Field id="smtp-reply-to" label="Reply-To" error={fieldErrors.replyTo}>
                  <input
                    id="smtp-reply-to"
                    type="email"
                    value={form.replyTo}
                    onChange={(event) => updateField("replyTo", event.target.value)}
                    maxLength={320}
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors.replyTo)}
                    aria-describedby={
                      fieldErrors.replyTo ? "smtp-reply-to-error" : undefined
                    }
                    placeholder="hr@example.com"
                    className={inputClass(Boolean(fieldErrors.replyTo))}
                  />
                </Field>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-500">
                    Kiểm tra gần nhất
                  </p>
                  <dl className="mt-3 grid gap-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Thời điểm</dt>
                      <dd className="text-right font-bold text-slate-800">
                        {formatDateTime(configuration.lastTestAt)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Người nhận</dt>
                      <dd className="break-all text-right font-bold text-slate-800">
                        {configuration.lastTestRecipient ?? "Chưa có"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-200 pt-5">
            <p className="max-w-xl text-xs leading-5 text-slate-500">
              Lưu cấu hình không tự động gửi email. Thay host, port, bảo mật, username,
              password hoặc Email người gửi sẽ yêu cầu kiểm tra lại.
              {hasUnsavedChanges && configuration.configured && (
                <span className="mt-1 block font-bold text-amber-700">
                  Hãy lưu thay đổi trước khi gửi email kiểm tra.
                </span>
              )}
            </p>
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              {configuration.configured && configuration.status !== "DISABLED" && (
                <button
                  type="button"
                  onClick={() => setDisableDialogOpen(true)}
                  disabled={busy}
                  className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50/40 px-5 text-sm font-bold text-rose-700 transition-all hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  <Ban className="h-4 w-4" />
                  Vô hiệu hóa
                </button>
              )}
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving
                  ? "Đang lưu..."
                  : configuration.status === "DISABLED"
                    ? "Lưu và cấu hình lại"
                    : "Lưu cấu hình"}
              </button>
              <button
                type="button"
                onClick={openTestDialog}
                disabled={busy || !canTest}
                aria-describedby="smtp-test-button-help"
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-orange-500 px-6 text-sm font-black text-white shadow-md shadow-orange-200 transition-all hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50 sm:w-auto"
              >
                {testing ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {testing ? "Đang gửi..." : "Gửi email kiểm tra"}
              </button>
              <span id="smtp-test-button-help" className="sr-only">
                Email kiểm tra chỉ dùng cấu hình đã lưu. Người nhận mặc định là ADMIN
                đang đăng nhập và có thể thay đổi trong hộp xác nhận.
              </span>
            </div>
          </div>
        </form>
      </div>

      <Dialog
        open={testDialogOpen}
        onOpenChange={(open) => {
          if (open) {
            openTestDialog();
          } else {
            closeTestDialog();
          }
        }}
      >
        <DialogContent className="max-w-lg gap-0 overflow-hidden p-0" showCloseButton={!testing}>
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-50 text-orange-600">
                <Send className="h-5 w-5" />
              </span>
              <DialogTitle className="text-xl font-black text-slate-950">
                Gửi email kiểm tra thật?
              </DialogTitle>
            </div>
            <DialogDescription className="leading-6">
              Kiểm tra sender và người nhận trước khi xác nhận.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-6 py-5">
            <dl className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="grid gap-1 sm:grid-cols-[100px_1fr]">
                <dt className="font-semibold text-slate-500">Người gửi</dt>
                <dd className="break-all font-bold text-slate-900">
                  {testDialogSnapshot?.fromName} &lt;{testDialogSnapshot?.fromEmail}&gt;
                </dd>
              </div>
              <div className="grid gap-1 sm:grid-cols-[100px_1fr]">
                <dt className="font-semibold text-slate-500">Phiên bản</dt>
                <dd className="font-bold text-slate-900">
                  Revision {testDialogSnapshot?.revision}
                </dd>
              </div>
            </dl>
            <div>
              <label
                htmlFor="smtp-test-recipient"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Email nhận kiểm tra
              </label>
              <input
                id="smtp-test-recipient"
                type="email"
                value={testRecipient}
                onChange={(event) => {
                  setTestRecipient(event.target.value);
                  setTestRecipientError(null);
                }}
                maxLength={320}
                autoComplete="email"
                disabled={testing}
                aria-invalid={Boolean(testRecipientError)}
                aria-describedby={
                  testRecipientError
                    ? "smtp-test-recipient-error smtp-test-recipient-help"
                    : "smtp-test-recipient-help"
                }
                className={inputClass(Boolean(testRecipientError))}
              />
              <p id="smtp-test-recipient-help" className="mt-2 text-xs leading-5 text-slate-500">
                Mặc định là email ADMIN hiện tại. Bạn có thể nhập địa chỉ khác để nhận
                email kiểm tra.
              </p>
              {testRecipientError && (
                <p
                  id="smtp-test-recipient-error"
                  className="mt-1.5 text-xs font-semibold text-rose-700"
                >
                  {testRecipientError}
                </p>
              )}
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-black">Đây là hành động gửi email thật</p>
                <p className="mt-1 text-sm leading-6">
                  Hệ thống sẽ kết nối SMTP và gửi một email thật. Thao tác này có thể tạo
                  email trong hộp thư và được nhà cung cấp ghi nhận.
                </p>
                <p className="mt-2 text-xs font-bold">
                  Chỉ khi gửi thành công, cấu hình mới chuyển sang Sẵn sàng.
                </p>
              </div>
            </div>
          </div>
          <DialogFooter className="m-0 rounded-none px-6 py-4">
            <button
              type="button"
              onClick={closeTestDialog}
              disabled={testing}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => void handleTestEmail()}
              disabled={testing}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-black text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {testing ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {testing ? "Đang gửi..." : "Xác nhận gửi"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={disableDialogOpen}
        onOpenChange={(open) => {
          if (!disabling) setDisableDialogOpen(open);
        }}
      >
        <DialogContent className="max-w-md gap-0 overflow-hidden p-0" showCloseButton={!disabling}>
          <DialogHeader className="border-b border-slate-200 px-6 py-5 pr-14">
            <DialogTitle className="text-xl font-black text-slate-950">
              Vô hiệu hóa email gửi đi?
            </DialogTitle>
            <DialogDescription className="leading-6">
              Email tuyển dụng sẽ dừng gửi và hệ thống không dùng SMTP từ VPS để gửi thay.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
              <Ban className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="text-sm leading-6">
                Credential mã hóa vẫn được giữ. Khi cấu hình lại, bạn phải gửi email kiểm
                tra thành công trước khi email nghiệp vụ hoạt động.
              </p>
            </div>
          </div>
          <DialogFooter className="m-0 rounded-none px-6 py-4">
            <button
              type="button"
              onClick={() => setDisableDialogOpen(false)}
              disabled={disabling}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => void handleDisable()}
              disabled={disabling}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-black text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {disabling ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Ban className="h-4 w-4" />
              )}
              {disabling ? "Đang vô hiệu hóa..." : "Vô hiệu hóa"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({
  id,
  label,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}

function inputClass(invalid: boolean) {
  return `min-h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    invalid
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
      : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
  }`;
}
