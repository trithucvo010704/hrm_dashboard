"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BriefcaseBusiness, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { CategoryService } from "@/lib/services/category.service";
import { CategoryResponse, SaveCategoryRequest } from "@/lib/types/job";

const emptyForm: SaveCategoryRequest = { name: "", description: "", iconName: "category" };

export default function CategorySettingsTab() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [form, setForm] = useState<SaveCategoryRequest>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const [loadedCategories, managementAccess] = await Promise.all([
        CategoryService.getCategories(),
        CategoryService.canManageCategories(),
      ]);
      setCategories(loadedCategories);
      setCanManage(managementAccess);
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Không tải được ngành nghề." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const systemCategories = categories.filter((category) => category.scope === "SYSTEM");
  const companyCategories = categories.filter((category) => category.scope === "COMPANY");

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      if (editingId) {
        await CategoryService.updateCategory(editingId, form);
        setNotice({ type: "success", text: "Đã cập nhật ngành nghề doanh nghiệp." });
      } else {
        await CategoryService.createCategory(form);
        setNotice({ type: "success", text: "Đã thêm ngành nghề doanh nghiệp." });
      }
      resetForm();
      await loadCategories();
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Không lưu được ngành nghề." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setSaving(true);
    setNotice(null);
    try {
      await CategoryService.deleteCategory(id);
      setDeletingId(null);
      setNotice({ type: "success", text: "Đã ngừng sử dụng ngành nghề doanh nghiệp." });
      await loadCategories();
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Không xóa được ngành nghề." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-60 items-center justify-center text-slate-500"><Loader2 className="mr-2 h-5 w-5 animate-spin" />Đang tải ngành nghề...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <BriefcaseBusiness className="h-6 w-6 text-orange-600" /> Ngành nghề tuyển dụng
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Ngành hệ thống dùng chung cho mọi doanh nghiệp. OWNER/ADMIN có thể bổ sung ngành riêng; dữ liệu này được dùng trực tiếp khi tạo Job và sinh JD.
        </p>
      </div>

      {notice && (
        <div role={notice.type === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm font-semibold ${notice.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
          {notice.text}
        </div>
      )}

      {canManage && (
        <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4 lg:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Tên ngành nghề *</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={100} required className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="Ví dụ: Thương mại điện tử" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Icon</span>
            <input value={form.iconName ?? ""} onChange={(event) => setForm({ ...form, iconName: event.target.value })} maxLength={50} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="Material icon, ví dụ: category" />
          </label>
          <label className="space-y-1.5 lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Mô tả</span>
            <textarea value={form.description ?? ""} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500/20" />
          </label>
          <div className="flex flex-wrap justify-end gap-2 lg:col-span-2">
            {editingId && <button type="button" onClick={resetForm} className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700">Hủy sửa</button>}
            <button type="submit" disabled={saving || !form.name.trim()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white disabled:opacity-50">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {editingId ? "Lưu thay đổi" : "Thêm ngành nghề"}
            </button>
          </div>
        </form>
      )}

      {!canManage && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Bạn có quyền xem và sử dụng ngành nghề. Chỉ OWNER hoặc ADMIN được quản lý ngành nghề riêng của doanh nghiệp.
        </div>
      )}

      <section className="space-y-3">
        <h4 className="text-sm font-black uppercase tracking-wider text-slate-600">Ngành nghề doanh nghiệp ({companyCategories.length})</h4>
        {companyCategories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">Chưa có ngành nghề riêng. Danh sách hệ thống bên dưới đã sẵn sàng để tạo Job.</p>
        ) : companyCategories.map((category) => (
          <div key={category.id} className="flex flex-col gap-3 rounded-xl border border-orange-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-bold text-slate-900">{category.name}</p>
              <p className="mt-1 text-sm text-slate-500">{category.description || "Chưa có mô tả"}</p>
            </div>
            {category.editable && (
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => { setEditingId(category.id); setDeletingId(null); setForm({ name: category.name, description: category.description ?? "", iconName: category.iconName ?? "category" }); }} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-bold text-slate-700"><Pencil className="h-4 w-4" />Sửa</button>
                {deletingId === category.id ? (
                  <>
                    <button type="button" onClick={() => void remove(category.id)} disabled={saving} className="h-10 rounded-xl bg-rose-600 px-3 text-sm font-bold text-white">Xác nhận</button>
                    <button type="button" onClick={() => setDeletingId(null)} className="h-10 rounded-xl border border-slate-300 px-3 text-sm font-bold">Hủy</button>
                  </>
                ) : (
                  <button type="button" onClick={() => setDeletingId(category.id)} className="grid h-10 w-10 place-items-center rounded-xl border border-rose-200 text-rose-600" aria-label={`Xóa ${category.name}`}><Trash2 className="h-4 w-4" /></button>
                )}
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h4 className="text-sm font-black uppercase tracking-wider text-slate-600">Ngành nghề hệ thống ({systemCategories.length})</h4>
        <div className="grid gap-3 md:grid-cols-2">
          {systemCategories.map((category) => (
            <div key={category.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-slate-900">{category.name}</p>
                <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-black text-blue-700">HỆ THỐNG</span>
              </div>
              <p className="mt-2 text-sm leading-5 text-slate-500">{category.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
