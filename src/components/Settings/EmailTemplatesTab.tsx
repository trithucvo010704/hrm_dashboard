import React, { useCallback, useEffect, useState } from "react";
import { Mail, Plus, Search, Tag, Save, Send } from "lucide-react";
import { FormService } from "@/lib/services/form.service";

interface EmailTemplate {
  id: string;
  formId: string;
  name: string;
  subject: string;
  content: string;
}

export default function EmailTemplatesTab() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const [activeTemplateId, setActiveTemplateId] = useState<string>("");
  const activeTemplate = templates.find(t => t.id === activeTemplateId);

  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");

  const loadTemplates = useCallback(async () => {
    try {
      const forms = await FormService.getForms();
      const flattened = forms.flatMap((form) =>
        form.templates.map((template) => ({
          id: template.id,
          formId: form.id,
          name: form.formName || form.type,
          subject: template.subject,
          content: template.content,
        })),
      );
      setTemplates(flattened);
      const nextActive = flattened[0];
      setActiveTemplateId(nextActive?.id || "");
      setSubject(nextActive?.subject || "");
      setContent(nextActive?.content || "");
    } catch (error) {
      console.error("Failed to load email templates", error);
      setTemplates([]);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleTemplateChange = (id: string) => {
    setActiveTemplateId(id);
    const tmpl = templates.find(t => t.id === id);
    if (tmpl) {
      setSubject(tmpl.subject);
      setContent(tmpl.content);
    }
  };

  const insertTag = (tag: string) => {
    setContent(prev => prev + ` {{${tag}}}`);
  };

  const handleSave = async () => {
    if (!activeTemplate) return;
    setIsSaving(true);
    try {
      await FormService.updateTemplate(activeTemplate.id, { subject, content });
      await loadTemplates();
      alert("Đã lưu template email.");
    } catch (error) {
      console.error(error);
      alert("Lưu template thất bại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex h-[70vh] bg-white/50 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      
      {/* Left Column: Template List */}
      <div className="w-1/3 border-r border-slate-200 bg-slate-50/50 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white/50">
          <h3 className="font-bold text-slate-800">Mẫu Email</h3>
          <button disabled className="w-8 h-8 rounded-lg bg-[#f97316]/10 text-[#f97316] flex items-center justify-center opacity-50 cursor-not-allowed">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316]/30 bg-white" 
              placeholder="Tìm mẫu..." 
              type="text" 
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {templates.map((tmpl) => (
            <button
              key={tmpl.id}
              onClick={() => handleTemplateChange(tmpl.id)}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-colors ${
                activeTemplateId === tmpl.id 
                  ? "bg-white shadow-sm border border-slate-200" 
                  : "hover:bg-slate-100/80 border border-transparent"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${activeTemplateId === tmpl.id ? 'bg-[#f97316]/10 text-[#f97316]' : 'bg-slate-200 text-slate-500'}`}>
                <Mail className="w-4 h-4" />
              </div>
              <div className="overflow-hidden">
                <div className={`font-semibold text-sm truncate ${activeTemplateId === tmpl.id ? 'text-[#f97316]' : 'text-slate-700'}`}>
                  {tmpl.name}
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">
                  {tmpl.subject}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Column: Editor */}
      <div className="w-2/3 flex flex-col bg-white">
        {activeTemplate ? (
          <>
            <div className="p-6 border-b border-slate-200 bg-slate-50/50">
              <div className="mb-4">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Tiêu đề (Subject)</label>
                <input 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f97316]/30"
                  type="text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Thẻ nội dung (Tags)</label>
                <div className="flex flex-wrap gap-2">
                  {['candidate_name', 'job_title', 'interview_time', 'interview_location', 'company_name'].map(tag => (
                    <button 
                      key={tag}
                      onClick={() => insertTag(tag)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-600 border border-blue-100 text-xs font-mono hover:bg-blue-100 transition-colors"
                    >
                      <Tag className="w-3 h-3" />
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 p-6 flex flex-col">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Nội dung (Body)</label>
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full flex-1 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 font-mono resize-none focus:outline-none focus:ring-2 focus:ring-[#f97316]/30 custom-scrollbar"
                placeholder="Nhập nội dung email..."
              ></textarea>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
              <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors flex items-center gap-2">
                <Send className="w-4 h-4" />
                Gửi thử (Test)
              </button>
              <button onClick={handleSave} disabled={isSaving} className="px-4 py-2 bg-[#f97316] text-white rounded-lg text-sm font-semibold hover:bg-[#ea580c] transition-colors flex items-center gap-2 shadow-sm shadow-[#f97316]/20 disabled:opacity-60">
                <Save className="w-4 h-4" />
                {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <Mail className="w-12 h-12 mb-4 opacity-50" />
            <p>Chọn một mẫu email để chỉnh sửa</p>
          </div>
        )}
      </div>
    </div>
  );
}
