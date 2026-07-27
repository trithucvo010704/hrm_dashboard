import React, { useEffect, useState } from "react";
import { User, Save } from "lucide-react";
import { BusinessService } from "@/lib/services/business.service";

export default function GeneralTab() {
  const [generalForm, setGeneralForm] = useState({
    businessName: "",
    supportEmail: "",
    phone: "",
    address: "",
    website: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    BusinessService.getProfile()
      .then((profile) => {
        setGeneralForm((prev) => ({
          ...prev,
          businessName: profile.companyName || "",
          supportEmail: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          website: profile.website || "",
        }));
      })
      .catch((error) => console.error("Failed to load business profile", error));
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await BusinessService.updateProfile({
        companyName: generalForm.businessName,
        phone: generalForm.phone,
        address: generalForm.address,
        website: generalForm.website,
      });
      alert("Đã lưu thông tin doanh nghiệp.");
    } catch (error) {
      console.error(error);
      alert("Lưu thông tin doanh nghiệp thất bại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <User className="w-6 h-6 text-[#f97316]" /> Thông tin doanh nghiệp
        </h3>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Tên doanh nghiệp</label>
            <input 
              type="text"
              value={generalForm.businessName}
              onChange={(e) => setGeneralForm({...generalForm, businessName: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email hỗ trợ</label>
            <input 
              type="email"
              value={generalForm.supportEmail}
              disabled
              aria-describedby="support-email-help"
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm text-slate-500"
            />
            <p id="support-email-help" className="text-xs leading-5 text-slate-500">
              API hồ sơ hiện chỉ cung cấp email này để xem, chưa hỗ trợ chỉnh sửa.
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Số điện thoại</label>
            <input
              type="tel"
              value={generalForm.phone}
              onChange={(e) => setGeneralForm({...generalForm, phone: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Website</label>
            <input
              type="text"
              value={generalForm.website}
              onChange={(e) => setGeneralForm({...generalForm, website: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            />
          </div>
          <div className="space-y-2 xl:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Địa chỉ</label>
            <input
              type="text"
              value={generalForm.address}
              onChange={(e) => setGeneralForm({...generalForm, address: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-200 flex justify-end">
        <button onClick={handleSave} disabled={isSaving} className="px-6 py-2.5 bg-[#f97316] text-white rounded-xl font-bold shadow-md hover:bg-[#ea580c] transition-colors flex items-center gap-2 disabled:opacity-60">
          <Save className="w-5 h-5" /> {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>
    </div>
  );
}
