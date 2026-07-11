import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FolderPlus,
  Loader2,
  Mail,
  Plus,
  Save,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { FormService } from "@/lib/services/form.service";
import { FormResponse, FormScope, FormType } from "@/lib/types/form";

interface EmailTemplateItem {
  id: string;
  formId: string;
  formName: string;
  type: FormType;
  subject: string;
  content: string;
  scope: FormScope;
  editable: boolean;
}

type EditorMode = "idle" | "edit" | "create";

const FORM_TYPE_LABEL: Record<FormType, string> = {
  APPLY_CONFIRM: "Xác nhận ứng tuyển",
  PASS: "Pass / đi tiếp",
  FAIL: "Fail / từ chối",
};

const PLACEHOLDER_TAGS = [
  "CandidateName",
  "JobTitle",
  "CompanyName",
  "RoundName",
  "Status",
  "Note",
  "Date",
];

const DEFAULT_NEW_TEMPLATE = {
  formName: "Mẫu email ứng tuyển",
  type: "APPLY_CONFIRM" as FormType,
  targetFormId: "",
  subject: "Xác nhận hồ sơ ứng tuyển {{JobTitle}}",
  content:
    "Xin chào {{CandidateName}},\n\nCảm ơn bạn đã ứng tuyển vị trí {{JobTitle}} tại {{CompanyName}}. Chúng tôi đã nhận được hồ sơ của bạn và sẽ phản hồi khi có cập nhật tiếp theo.\n\nTrân trọng,\n{{CompanyName}}",
};

function flattenTemplates(forms: FormResponse[]): EmailTemplateItem[] {
  return forms.flatMap((form) =>
    form.templates.map((template) => ({
      id: template.id,
      formId: form.id,
      formName: form.formName || FORM_TYPE_LABEL[form.type],
      type: form.type,
      subject: template.subject,
      content: template.content,
      scope: form.scope,
      editable: form.editable,
    })),
  );
}

export default function EmailTemplatesTab() {
  const [forms, setForms] = useState<FormResponse[]>([]);
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState("");
  const [mode, setMode] = useState<EditorMode>("idle");
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [newTemplate, setNewTemplate] = useState(DEFAULT_NEW_TEMPLATE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const activeTemplate = templates.find((template) => template.id === activeTemplateId);

  const filteredTemplates = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return templates;
    return templates.filter((template) =>
      [template.formName, FORM_TYPE_LABEL[template.type], template.subject]
        .join(" ")
        .toLowerCase()
        .includes(cleanQuery),
    );
  }, [query, templates]);

  const loadTemplates = useCallback(async (preferredTemplateId?: string) => {
    setIsLoading(true);
    try {
      const nextForms = await FormService.getForms();
      const flattened = flattenTemplates(nextForms);
      setForms(nextForms);
      setTemplates(flattened);

      const nextActive =
        flattened.find((template) => template.id === preferredTemplateId) ??
        flattened[0];

      if (nextActive) {
        setActiveTemplateId(nextActive.id);
        setSubject(nextActive.subject);
        setContent(nextActive.content);
        setMode("edit");
      } else {
        setActiveTemplateId("");
        setSubject("");
        setContent("");
        setMode("create");
      }
    } catch (error) {
      console.error("Failed to load email templates", error);
      setForms([]);
      setTemplates([]);
      setActiveTemplateId("");
      setMode("create");
      setMessage({ type: "error", text: "Không tải được thư viện mẫu email." });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const selectTemplate = (template: EmailTemplateItem) => {
    setMode("edit");
    setActiveTemplateId(template.id);
    setSubject(template.subject);
    setContent(template.content);
    setMessage(null);
  };

  const startCreate = () => {
    const firstForm = forms.find((form) => form.editable);
    setMode("create");
    setActiveTemplateId("");
    setNewTemplate({
      ...DEFAULT_NEW_TEMPLATE,
      targetFormId: firstForm?.id ?? "",
      type: firstForm?.type ?? DEFAULT_NEW_TEMPLATE.type,
      formName: firstForm ? "" : DEFAULT_NEW_TEMPLATE.formName,
    });
    setMessage(null);
  };

  const insertTag = (tag: string) => {
    if (mode === "create") {
      setNewTemplate((prev) => ({ ...prev, content: `${prev.content} {{${tag}}}` }));
      return;
    }
    setContent((prev) => `${prev} {{${tag}}}`);
  };

  const handleSave = async () => {
    if (!activeTemplate || !activeTemplate.editable) return;
    if (!subject.trim() || !content.trim()) {
      setMessage({ type: "error", text: "Tiêu đề và nội dung email là bắt buộc." });
      return;
    }
    setIsSaving(true);
    setMessage(null);
    try {
      await FormService.updateTemplate(activeTemplate.id, {
        subject: subject.trim(),
        content: content.trim(),
      });
      await loadTemplates(activeTemplate.id);
      setMessage({ type: "success", text: "Đã lưu mẫu email." });
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Lưu mẫu email thất bại." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!newTemplate.subject.trim() || !newTemplate.content.trim()) {
      setMessage({ type: "error", text: "Tiêu đề và nội dung email là bắt buộc." });
      return;
    }
    setIsSaving(true);
    setMessage(null);
    try {
      let formId = newTemplate.targetFormId;
      if (!formId) {
        if (!newTemplate.formName.trim()) {
          setMessage({ type: "error", text: "Tên nhóm mẫu là bắt buộc khi tạo nhóm mới." });
          setIsSaving(false);
          return;
        }
        const form = await FormService.createForm({
          formName: newTemplate.formName.trim(),
          type: newTemplate.type,
        });
        formId = form.id;
      }
      const created = await FormService.addTemplate(formId, {
        subject: newTemplate.subject.trim(),
        content: newTemplate.content.trim(),
      });
      await loadTemplates(created.id);
      setMessage({ type: "success", text: "Đã tạo mẫu email mới." });
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Tạo mẫu email thất bại. Kiểm tra tên nhóm có bị trùng không." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!activeTemplate || !activeTemplate.editable) return;
    const confirmed = window.confirm("Xóa mẫu email này? Hành động này không thể hoàn tác.");
    if (!confirmed) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await FormService.deleteTemplate(activeTemplate.id);
      await loadTemplates();
      setMessage({ type: "success", text: "Đã xóa mẫu email." });
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Xóa mẫu email thất bại." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloneSystemTemplate = async () => {
    if (!activeTemplate || activeTemplate.scope !== "SYSTEM") return;
    setIsSaving(true);
    setMessage(null);
    try {
      const form = await FormService.cloneSystemForm(activeTemplate.formId);
      const created = form.templates.find((template) => template.isDefault) ?? form.templates[0];
      await loadTemplates(created?.id);
      setMessage({ type: "success", text: "Đã tạo bản sao riêng cho công ty. Bạn có thể chỉnh sửa bản này." });
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Không thể sao chép mẫu hệ thống." });
    } finally {
      setIsSaving(false);
    }
  };

  const editorSubject = mode === "create" ? newTemplate.subject : subject;
  const editorContent = mode === "create" ? newTemplate.content : content;

  return (
    <div className="grid min-h-[70vh] grid-cols-1 overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[320px_minmax(0,1fr)] lg:overflow-hidden">
      <aside className="flex min-h-0 max-h-[420px] flex-col border-b border-slate-200 bg-slate-50/70 lg:max-h-none lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Thư viện email</h3>
              <p className="mt-1 text-xs font-medium text-slate-500">{templates.length} mẫu đang có</p>
            </div>
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#f97316] text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#ea580c] active:scale-95"
              title="Tạo mẫu email"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#f97316]/50 focus:ring-4 focus:ring-orange-500/10"
              placeholder="Tìm theo tên, loại, subject..."
              type="text"
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
              ))}
            </div>
          ) : filteredTemplates.length > 0 ? (
            <div className="space-y-1">
              {filteredTemplates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => selectTemplate(template)}
                  className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                    activeTemplateId === template.id && mode === "edit"
                      ? "border-orange-200 bg-white shadow-sm"
                      : "border-transparent hover:bg-white hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      activeTemplateId === template.id && mode === "edit"
                        ? "bg-orange-50 text-[#f97316]"
                        : "bg-slate-200 text-slate-500"
                    }`}>
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-bold text-slate-800">{template.formName}</span>
                        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                          template.scope === "SYSTEM" ? "bg-blue-50 text-blue-700" : "bg-orange-50 text-[#f97316]"
                        }`}>
                          {template.scope === "SYSTEM" ? "HỆ THỐNG" : "CÔNG TY"}
                        </span>
                        <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-500">
                          {FORM_TYPE_LABEL[template.type]}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-medium text-slate-500">{template.subject}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
              <FolderPlus className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-bold text-slate-800">Chưa có mẫu phù hợp</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Tạo mẫu đầu tiên để dùng khi cấu hình job và vòng tuyển dụng.</p>
              <button
                type="button"
                onClick={startCreate}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#f97316] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#ea580c]"
              >
                <Plus className="h-4 w-4" />
                Tạo mẫu
              </button>
            </div>
          )}
        </div>
      </aside>

      <section className="flex min-h-0 flex-col bg-white">
        <div className="border-b border-slate-200 bg-slate-50/60 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#f97316]">
                {mode === "create" ? "Tạo mẫu mới" : "Chỉnh sửa mẫu"}
              </p>
              <h3 className="mt-1 text-xl font-black text-slate-950">
                {mode === "create" ? "Mẫu email dùng cho job" : activeTemplate?.formName ?? "Mẫu email"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {activeTemplate?.scope === "SYSTEM"
                  ? "Mẫu dùng chung chỉ đọc. Sao chép mẫu này để công ty tự chỉnh sửa."
                  : "Các mẫu này sẽ được HR chọn ở bước cấu hình cuối của job và từng vòng tuyển dụng."}
              </p>
            </div>
            {message && (
              <div className={`flex max-w-md items-start gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                message.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}>
                {message.type === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4" /> : <AlertCircle className="mt-0.5 h-4 w-4" />}
                <span>{message.text}</span>
              </div>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {mode === "create" && (
            <div className="mb-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:grid-cols-[1fr_220px]">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Nhóm mẫu có sẵn
                </label>
                <select
                  value={newTemplate.targetFormId}
                  onChange={(event) => {
                    const form = forms.find((item) => item.id === event.target.value);
                    setNewTemplate((prev) => ({
                      ...prev,
                      targetFormId: event.target.value,
                      type: form?.type ?? prev.type,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-[#f97316]/50 focus:ring-4 focus:ring-orange-500/10"
                >
                  <option value="">Tạo nhóm mẫu mới</option>
                  {forms.filter((form) => form.editable).map((form) => (
                    <option key={form.id} value={form.id}>
                      {form.formName || FORM_TYPE_LABEL[form.type]} - {FORM_TYPE_LABEL[form.type]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Loại sự kiện
                </label>
                <select
                  value={newTemplate.type}
                  disabled={Boolean(newTemplate.targetFormId)}
                  onChange={(event) => setNewTemplate((prev) => ({ ...prev, type: event.target.value as FormType }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#f97316]/50 focus:ring-4 focus:ring-orange-500/10"
                >
                  {Object.entries(FORM_TYPE_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              {!newTemplate.targetFormId && (
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Tên nhóm mẫu
                  </label>
                  <input
                    value={newTemplate.formName}
                    onChange={(event) => setNewTemplate((prev) => ({ ...prev, formName: event.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-[#f97316]/50 focus:ring-4 focus:ring-orange-500/10"
                    placeholder="Ví dụ: Pass vòng kỹ thuật"
                    type="text"
                  />
                </div>
              )}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Subject
            </label>
            <input
              value={editorSubject}
              disabled={mode === "edit" && !activeTemplate?.editable}
              onChange={(event) => {
                if (mode === "create") {
                  setNewTemplate((prev) => ({ ...prev, subject: event.target.value }));
                } else {
                  setSubject(event.target.value);
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 outline-none transition focus:border-[#f97316]/50 focus:ring-4 focus:ring-orange-500/10"
              placeholder="Nhập tiêu đề email"
              type="text"
            />
          </div>

          <div className="mb-4">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Biến nội dung
            </label>
            <div className="flex flex-wrap gap-2">
              {PLACEHOLDER_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => insertTag(tag)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-mono font-bold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#f97316]"
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-h-[360px] flex-col">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Nội dung email
            </label>
            <textarea
              value={editorContent}
              disabled={mode === "edit" && !activeTemplate?.editable}
              onChange={(event) => {
                if (mode === "create") {
                  setNewTemplate((prev) => ({ ...prev, content: event.target.value }));
                } else {
                  setContent(event.target.value);
                }
              }}
              className="min-h-[360px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-6 text-slate-700 outline-none transition focus:border-[#f97316]/50 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
              placeholder="Nhập nội dung email..."
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4">
          <button
            type="button"
            onClick={handleDelete}
            disabled={mode !== "edit" || !activeTemplate?.editable || isSaving}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Xóa mẫu
          </button>
          {activeTemplate?.scope === "SYSTEM" ? (
            <button
              type="button"
              onClick={handleCloneSystemTemplate}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#f97316] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#ea580c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Sao chép cho công ty
            </button>
          ) : (
          <button
            type="button"
            onClick={mode === "create" ? handleCreate : handleSave}
            disabled={isSaving || isLoading || (mode === "edit" && !activeTemplate?.editable)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#f97316] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#ea580c] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {mode === "create" ? "Tạo mẫu email" : "Lưu thay đổi"}
          </button>
          )}
        </div>
      </section>
    </div>
  );
}
