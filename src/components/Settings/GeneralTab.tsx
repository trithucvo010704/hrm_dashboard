import React, { useEffect, useState } from "react";
import { User, Save } from "lucide-react";
import { BusinessService } from "@/lib/services/business.service";

export default function GeneralTab() {
  const [generalForm, setGeneralForm] = useState({
    businessName: "",
    supportEmail: "",
    timezone: "Asia/Ho_Chi_Minh",
    language: "vi",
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
              onChange={(e) => setGeneralForm({...generalForm, supportEmail: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Múi giờ</label>
            <select 
              value={generalForm.timezone}
              onChange={(e) => setGeneralForm({...generalForm, timezone: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            >
              <option value="Asia/Ho_Chi_Minh">Asia/Ho_Chi_Minh (GMT+7)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Ngôn ngữ mặc định</label>
            <select 
              value={generalForm.language}
              onChange={(e) => setGeneralForm({...generalForm, language: e.target.value})}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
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
