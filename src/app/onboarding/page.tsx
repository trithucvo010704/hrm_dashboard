'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/Layout/PublicHeader';
import { GlassCard } from '@/components/UI/GlassCard';
import { Building, CircleAlert, Save } from 'lucide-react';
import { BusinessService } from '@/lib/services/business.service';

export default function OnboardingPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    phone: '',
    address: '',
    website: ''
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
              <h3 className="font-semibold text-primary">Thiết lập ban đầu</h3>
              <p className="text-xs text-text-muted">Hồ sơ doanh nghiệp</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <div className="flex items-center gap-3 p-3 bg-secondary-container text-on-secondary-container rounded-lg font-bold">
              <Building size={18} />
              <span className="text-sm">Thông tin công ty</span>
            </div>
          </nav>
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

            {/* Right Panel: persisted-scope guidance */}
            <section className="lg:col-span-4 flex flex-col gap-6">
              <GlassCard className="p-6 border-t-4 border-secondary shadow-lg bg-white/60">
                <div className="flex items-center gap-2 mb-3 text-secondary">
                  <Save size={18} aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider">Dữ liệu được lưu</span>
                </div>
                <p className="text-sm leading-6 text-on-surface-variant">
                  Nút Hoàn tất chỉ lưu tên công ty, số điện thoại, địa chỉ và website qua API hồ sơ doanh nghiệp.
                </p>
                <div className="mt-4 flex items-start gap-2 border-t border-outline-variant/30 pt-4 text-xs leading-5 text-text-muted">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>Logo và kết nối mạng xã hội chưa được cấu hình tại bước này.</p>
                </div>
              </GlassCard>
            </section>
            
          </div>
        </main>
      </div>
    </div>
  );
}
