import React, { useState } from "react";
import { X, Sparkles, RefreshCw, Globe, Link as LinkIcon, Plus, Send } from "lucide-react";
import { SocialService } from "@/lib/services/social.service";
import { PostRequest } from "@/lib/types/social";

interface PublisherModalProps {
  onClose: () => void;
}

export default function PublisherModal({ onClose }: PublisherModalProps) {
  const [targetUrls, setTargetUrls] = useState<string[]>([""]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  
  const [formData, setFormData] = useState<PostRequest>({
    jobId: "job-new-123", // Simulated job ID for now
    jdTitle: "", 
    jdContent: "",
    location: "",
    salary: "",
    applyUrl: "",
    targetUrls: [""],
    draftOnly: false,
  });

  // UI mapping fields for JD Generation
  const [uiFields, setUiFields] = useState({
    jobTitle: "",
    location: "",
    salary: "",
    applyUrl: ""
  });

  const handleAddUrl = () => {
    const newUrls = [...targetUrls, ""];
    setTargetUrls(newUrls);
    setFormData({ ...formData, targetUrls: newUrls });
  };

  const handleUrlChange = (index: number, value: string) => {
    const newUrls = [...targetUrls];
    newUrls[index] = value;
    setTargetUrls(newUrls);
    setFormData({ ...formData, targetUrls: newUrls });
  };

  const handleRemoveUrl = (index: number) => {
    const newUrls = targetUrls.filter((_, i) => i !== index);
    setTargetUrls(newUrls);
    setFormData({ ...formData, targetUrls: newUrls });
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const result = await SocialService.optimizePost({
        ...formData,
        jdTitle: uiFields.jobTitle,
        location: uiFields.location,
        salary: uiFields.salary,
        applyUrl: uiFields.applyUrl,
      });
      setFormData({
        ...formData,
        jdContent: result.generatedContent || formData.jdContent,
        jdTitle: uiFields.jobTitle
      });
    } catch (error) {
      console.error(error);
      alert("Tối ưu nội dung thất bại.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      await SocialService.post({
        ...formData,
        jdTitle: uiFields.jobTitle,
        location: uiFields.location,
        salary: uiFields.salary,
        applyUrl: uiFields.applyUrl,
        targetUrls,
      });
      setIsPublishing(false);
      onClose();
      alert("Đã gửi yêu cầu đăng bài qua SocialPoster Agent thành công!");
    } catch (error) {
      console.error(error);
      setIsPublishing(false);
      alert("Gửi SocialPoster Agent thất bại. Hãy kiểm tra worker hoặc cấu hình RPA.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 shrink-0">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Tạo chiến dịch Social RPA</h3>
            <p className="text-sm text-slate-500">Thiết lập nội dung và target URL để Agent tự động đăng bài.</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 flex gap-6">
          {/* Left Column: Form Info */}
          <div className="flex-1 space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Tên công việc (Job Title)</label>
              <input 
                type="text"
                value={uiFields.jobTitle}
                onChange={(e) => setUiFields({...uiFields, jobTitle: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
                placeholder="VD: Senior Frontend Developer"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">Địa điểm</label>
                <input 
                  type="text"
                  value={uiFields.location}
                  onChange={(e) => setUiFields({...uiFields, location: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
                  placeholder="VD: Hà Nội"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">Mức lương</label>
                <input 
                  type="text"
                  value={uiFields.salary}
                  onChange={(e) => setUiFields({...uiFields, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
                  placeholder="VD: Thoả thuận"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">URL Ứng tuyển</label>
              <input 
                type="text"
                value={uiFields.applyUrl}
                onChange={(e) => setUiFields({...uiFields, applyUrl: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm"
                placeholder="https://"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-slate-700">Nội dung JD gốc</label>
                <button 
                  onClick={handleOptimize}
                  disabled={isOptimizing}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 disabled:opacity-50"
                >
                  {isOptimizing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Tối ưu AI
                </button>
              </div>
              <textarea 
                value={formData.jdContent}
                onChange={(e) => setFormData({...formData, jdContent: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#f97316]/30 outline-none text-sm min-h-[120px] resize-y"
                placeholder="Nhập nội dung JD thô vào đây..."
              />
            </div>
          </div>

          {/* Right Column: Facebook Config */}
          <div className="flex-1 space-y-4 border-l border-slate-200 pl-6">
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-center gap-2 text-blue-800 mb-2">
                <Globe className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold">Target URLs (Facebook)</h4>
              </div>
              <p className="text-xs text-blue-600/80 mb-4">
                Nhập link các Group hoặc Fanpage Facebook. SocialPoster Agent sẽ tự động mở trình duyệt ẩn, vào các URL này và đăng bài theo nội dung bên trái.
              </p>
              
              <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                {targetUrls.map((url, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="relative flex-1">
                      <LinkIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        value={url}
                        onChange={(e) => handleUrlChange(index, e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/30 outline-none text-sm"
                        placeholder="https://facebook.com/groups/..."
                      />
                    </div>
                    {targetUrls.length > 1 && (
                      <button 
                        onClick={() => handleRemoveUrl(index)}
                        className="p-2 text-slate-400 hover:text-red-500 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              
              <button 
                onClick={handleAddUrl}
                className="mt-3 flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                <Plus className="w-3 h-3" /> Thêm URL Facebook
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 border border-slate-300 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Hủy bỏ
          </button>
          <button 
            onClick={handlePublish}
            disabled={isPublishing}
            className="px-6 py-2 bg-[#f97316] text-white rounded-xl font-bold shadow-md hover:bg-[#ea580c] transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {isPublishing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isPublishing ? 'Đang gửi Agent...' : 'Khởi chạy Agent'}
          </button>
        </div>
      </div>
    </div>
  );
}
