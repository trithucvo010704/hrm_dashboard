'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { GlassCard } from '@/components/UI/GlassCard';
import { Building, Phone, Share2, CheckCircle, Camera, Globe, Link as LinkIcon, Sparkles } from 'lucide-react';
import { BusinessService } from '@/lib/services/business.service';

export default function OnboardingPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    phone: '',
    address: '',
    website: '',
    avatarUrl: null as File | null
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await BusinessService.updateProfile({
        companyName: formData.companyName,
        phone: formData.phone,
        address: formData.address,
        website: formData.website,
      });
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
      alert('Không lưu được hồ sơ công ty. Vui lòng kiểm tra backend hoặc token đăng nhập.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="bg-bg-public text-on-surface antialiased overflow-x-hidden min-h-screen flex flex-col">
      <PublicHeader />
      
      <div className="flex flex-col md:flex-row min-h-screen bg-dashboard relative overflow-hidden">
        {/* Background gradient to show off glassmorphism */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-secondary/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none"></div>
        {/* Background Atmosphere */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none overflow-hidden">
          <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB2Z-__AxV_WevjkfOCxn2GDjK9Ijd6EyhDofhTowpbiG2WZqsEvoRKpXSWREh5ghd8drgTWFHGal-FajiEMpAmTPDJns4bLvYiOGqpvJVqT54aAF-DCPulJUjWBFyLgwvjxh7rwpqquLiYnAFVmypT0IIHcA9qZTo_KjPuYRPQnj_Rjo0TBXrFQSdB_xrYxtaWadKKYiiKKXHbW_KQYtQ-bxY0uMV5OGjLYmH1IN2v3YQulYLdlULKiH32gfKY6SfmwTPu2QwTVW9T')" }}></div>
        </div>

        {/* Sidebar */}
        <aside className="hidden md:flex w-64 p-6 flex-col bg-white/70 backdrop-blur-md border-r border-outline-variant/30 shadow-lg z-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <Building size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-primary">Bước 1 trên 4</h3>
              <p className="text-xs text-text-muted">Thiết lập hồ sơ</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <div className="flex items-center gap-3 p-3 bg-secondary-container text-on-secondary-container rounded-lg font-bold">
              <Building size={18} />
              <span className="text-sm">Company Info</span>
            </div>
            <div className="flex items-center gap-3 p-3 text-text-muted hover:bg-surface-container-low rounded-lg transition-all">
              <Phone size={18} />
              <span className="text-sm">Contact Details</span>
            </div>
            <div className="flex items-center gap-3 p-3 text-text-muted hover:bg-surface-container-low rounded-lg transition-all">
              <Share2 size={18} />
              <span className="text-sm">Social Connect</span>
            </div>
            <div className="flex items-center gap-3 p-3 text-text-muted hover:bg-surface-container-low rounded-lg transition-all">
              <CheckCircle size={18} />
              <span className="text-sm">Review</span>
            </div>
          </nav>

          <div className="mt-auto pt-6 border-t border-outline-variant/30">
            <button className="w-full py-3 border border-outline-variant/50 rounded-lg text-sm font-semibold text-primary hover:bg-primary/5 transition-all">
              Lưu bản nháp
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Center Panel: Company Profile Form */}
            <section className="lg:col-span-8">
              <GlassCard className="p-8 relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h1 className="text-2xl font-bold text-on-surface mb-1">Hồ sơ công ty</h1>
                    <p className="text-text-muted text-sm">Vui lòng cung cấp thông tin cơ bản để bắt đầu hành trình tuyển dụng chuyên nghiệp.</p>
                  </div>
                  <div className="px-4 py-2 bg-secondary/10 text-secondary rounded-full flex items-center gap-2">
                    <span className="w-2 h-2 bg-secondary rounded-full"></span>
                    <span className="text-xs font-bold uppercase tracking-wider">Hồ sơ mới</span>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  {/* Logo Upload */}
                  <div className="flex items-center gap-6 pb-6 border-b border-outline-variant/30">
                    <div className="relative group cursor-pointer">
                      <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center border-2 border-dashed border-primary/40 overflow-hidden relative">
                        <Camera className="text-primary opacity-50 group-hover:opacity-0 transition-opacity" size={32} />
                        <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-xs font-bold text-primary">TẢI LÊN</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-on-surface">Tải lên Logo</h4>
                      <p className="text-xs text-text-muted mb-2">Định dạng PNG, JPG (Tối đa 5MB)</p>
                      <button className="text-primary text-sm hover:underline font-medium" type="button" onClick={() => document.getElementById('avatar-upload')?.click()}>Chọn ảnh từ máy tính</button>
                      <input id="avatar-upload" type="file" className="hidden" accept="image/png, image/jpeg" onChange={(e) => setFormData({...formData, avatarUrl: e.target.files?.[0] || null})} />
                    </div>
                  </div>

                  {/* Form Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-muted ml-1 uppercase tracking-wider">Tên công ty</label>
                      <input 
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleInputChange}
                        required
                        className="w-full h-12 px-4 bg-white/50 border border-outline-variant/50 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                        placeholder="VD: Công ty TNHH HR Flow" 
                        type="text" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-muted ml-1 uppercase tracking-wider">Số điện thoại</label>
                      <input 
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full h-12 px-4 bg-white/50 border border-outline-variant/50 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                        placeholder="+84 900 000 000" 
                        type="tel" 
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-semibold text-text-muted ml-1 uppercase tracking-wider">Địa chỉ</label>
                      <input 
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="w-full h-12 px-4 bg-white/50 border border-outline-variant/50 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                        placeholder="Số nhà, Tên đường, Quận/Huyện, Thành phố" 
                        type="text" 
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-semibold text-text-muted ml-1 uppercase tracking-wider">Website</label>
                      <div className="flex h-12">
                        <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-outline-variant/50 bg-surface-container-low text-text-muted text-sm font-medium">https://</span>
                        <input 
                          name="website"
                          value={formData.website}
                          onChange={handleInputChange}
                          className="flex-1 px-4 bg-white/50 border border-outline-variant/50 rounded-r-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
                          placeholder="www.website.com" 
                          type="text" 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-8">
                    <button 
                      className={`w-full h-12 bg-primary-container text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all duration-300 ${isSubmitting ? 'opacity-80 cursor-wait' : 'hover:brightness-110 active:scale-95 pulse-primary'}`} 
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Đang lưu...' : 'Hoàn tất'}
                    </button>
                  </div>
                </form>
              </GlassCard>
            </section>

            {/* Right Panel: Integrations */}
            <section className="lg:col-span-4 flex flex-col gap-6">
              {/* Facebook Integration Card */}
              <GlassCard className="p-6 border-t-4 border-[#1877F2] shadow-lg relative overflow-hidden group">
                <div className="absolute inset-0 ai-scan-line pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#1877F2]/10 flex items-center justify-center">
                    <Globe className="text-[#1877F2]" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-on-surface">Kết nối Fanpage</h3>
                    <p className="text-xs text-text-muted">Đồng bộ tự động</p>
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant mb-6">Tự động hóa đăng bài viết và phản hồi ứng viên thông qua kênh Facebook của doanh nghiệp.</p>
                <button className="w-full py-2.5 bg-white border border-outline-variant/50 text-sm font-semibold text-[#1877F2] hover:bg-[#1877F2]/5 rounded-lg flex items-center justify-center gap-2 transition-all">
                  <LinkIcon size={16} />
                  Kết nối ngay
                </button>
              </GlassCard>

              {/* AI Insights Card */}
              <GlassCard className="p-6 border-t-4 border-secondary shadow-lg relative bg-white/60">
                <div className="flex items-center gap-2 mb-3 text-secondary">
                  <Sparkles size={18} />
                  <span className="text-xs font-bold uppercase tracking-wider">AI Hỗ trợ</span>
                </div>
                <p className="text-sm italic text-on-surface-variant mb-4">&quot;Một hồ sơ đầy đủ giúp tăng tỷ lệ phản hồi của các ứng viên hàng đầu lên tới 45%.&quot;</p>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-text-muted font-medium">Độ hoàn thiện</span>
                  <span className="text-xs font-bold text-secondary">25%</span>
                </div>
                <div className="w-full h-1.5 bg-secondary/20 rounded-full overflow-hidden">
                  <div className="h-full bg-secondary w-1/4 rounded-full"></div>
                </div>
              </GlassCard>
            </section>
            
          </div>
        </main>
      </div>
    </div>
  );
}
