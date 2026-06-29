"use client";

import React, { useCallback, useEffect, useState, use } from 'react';
import { JobRoundRequest, JobResponse } from '@/lib/types/job';
import { useRouter } from 'next/navigation';
import { JobService } from '@/lib/services/job.service';

export default function RoundsConfiguratorPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id: _jobId } = use(params);
  const [job, setJob] = useState<JobResponse | null>(null);
  const [rounds, setRounds] = useState<JobRoundRequest[]>([
    { roundIndex: 0, roundName: 'Đánh giá kỹ thuật' },
    { roundIndex: 1, roundName: 'Thiết kế kiến trúc' },
    { roundIndex: 2, roundName: 'Phỏng vấn văn hóa & nhân sự' },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadJob = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await JobService.getJobById(_jobId);
      setJob(response);
      if (response.rounds?.length) {
        setRounds(response.rounds.map((round) => ({
          roundIndex: round.roundIndex,
          roundName: round.roundName,
        })));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [_jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleRoundNameChange = (index: number, newName: string) => {
    const newRounds = [...rounds];
    newRounds[index].roundName = newName;
    setRounds(newRounds);
  };

  const handleAddRound = () => {
    setRounds([...rounds, { roundIndex: rounds.length, roundName: 'Vòng phỏng vấn mới' }]);
  };

  const handleDeleteRound = (index: number) => {
    const newRounds = rounds.filter((_, i) => i !== index).map((r, i) => ({ ...r, roundIndex: i }));
    setRounds(newRounds);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await JobService.updateRounds(_jobId, rounds);
      alert('Cập nhật vòng phỏng vấn thành công!');
      router.push('/dashboard/jobs');
    } catch (err) {
      console.error(err);
      alert('Đã có lỗi xảy ra khi lưu cấu hình vòng phỏng vấn.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto py-8">
      {/* Header Section */}
      <section className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[#f97316] font-bold">3.3</span>
            <span className="text-[#64748B]">/</span>
            <span className="text-[#64748B] font-medium">Cấu hình</span>
          </div>
          <h2 className="text-3xl font-bold text-[#0d1c2f] mb-1">Cấu hình vòng phỏng vấn</h2>
          <div className="flex items-center gap-4 text-[#64748B]">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]">work</span>
              <span className="text-base">{isLoading ? 'Đang tải...' : job?.title || 'Tin tuyển dụng'}</span>
          </div>
            <div className="w-1 h-1 bg-[#64748B]/30 rounded-full"></div>
            <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]">hub</span>
              <span className="text-base">{job?.categoryName || 'Chưa phân loại'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-md px-6 py-4 rounded-xl shadow-lg border border-[#f97316]/10 flex items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#f97316] to-transparent animate-[scan_4s_linear_infinite]" />
          <div>
            <p className="text-xs font-semibold text-[#64748B] uppercase">Tổng số vòng</p>
            <p className="text-2xl font-semibold text-[#f97316]">
              {String(rounds.length).padStart(2, '0')}
            </p>
          </div>
          <div className="h-10 w-px bg-white/20"></div>
          <div>
            <p className="text-xs font-semibold text-[#64748B] uppercase">Trạng thái</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#006c49]"></span>
              <span className="text-sm font-semibold text-[#006c49]">Đang thiết lập</span>
            </div>
          </div>
        </div>
      </section>

      {/* Round Cards List */}
      <div className="space-y-4">
        {rounds.map((round, index) => (
          <div 
            key={index} 
            className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20 group hover:border-[#f97316]/30 transition-all duration-300"
          >
            <div className="flex items-start gap-6">
              <div className="cursor-grab active:cursor-grabbing text-[#64748B]/40 hover:text-[#f97316] transition-colors flex flex-col items-center">
                <span className="material-symbols-outlined">drag_indicator</span>
                <span className="mt-2 w-10 h-10 rounded-full bg-[#dde9ff] flex items-center justify-center font-bold text-[#f97316] border border-[#f97316]/10">
                  {index + 1}
                </span>
              </div>
              <div className="flex-1 grid grid-cols-1 gap-6">
                {/* Name Input */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#64748B]">Tên vòng</label>
                  <input 
                    className="w-full bg-white/50 border-white/20 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl px-4 py-2.5 text-base outline-none transition-all" 
                    placeholder="Nhập tên vòng..." 
                    type="text" 
                    value={round.roundName}
                    onChange={(e) => handleRoundNameChange(index, e.target.value)}
                  />
                </div>
              </div>
              <button 
                onClick={() => handleDeleteRound(index)}
                className="p-2 text-[#64748B]/40 hover:text-[#ba1a1a] hover:bg-[#ffdad6]/20 rounded-xl transition-all self-start"
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-white/80 backdrop-blur-md rounded-2xl border border-[#f97316]/20 shadow-xl">
        <button 
          onClick={handleAddRound}
          className="flex items-center gap-2 px-6 py-3 border-2 border-[#f97316]/30 text-[#f97316] hover:bg-[#f97316]/5 rounded-xl font-bold transition-all group"
        >
          <span className="material-symbols-outlined group-hover:rotate-90 transition-transform">add</span>
          Thêm vòng
        </button>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button 
            onClick={() => router.back()}
            className="px-8 py-3 text-[#584237] hover:bg-black/5 rounded-xl transition-colors font-medium"
          >
            Hủy
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-12 py-3 bg-[#f97316] text-white rounded-xl font-bold text-lg shadow-lg transition-all ${isSaving ? 'opacity-70' : 'hover:shadow-[#f97316]/40 animate-[pulse-primary_2s_infinite]'}`}
          >
            {isSaving && <span className="material-symbols-outlined animate-spin">sync</span>}
            {isSaving ? 'Đang lưu...' : 'Lưu cấu hình'}
          </button>
        </div>
      </div>

      {/* Info Alert */}
      <div className="mt-8 p-4 bg-[#006398]/5 border border-[#006398]/20 rounded-xl flex items-start gap-4">
        <span className="material-symbols-outlined text-[#006398]">info</span>
        <div>
          <h4 className="font-bold text-[#006398] text-sm">Ghi chú cấu hình</h4>
          <p className="text-base text-[#004b74] mt-1">Các thay đổi đối với các vòng phỏng vấn sẽ ảnh hưởng đến tất cả các ứng viên hiện tại trong quy trình tuyển dụng này. Những ứng viên đã vượt qua một số vòng nhất định sẽ giữ nguyên trạng thái hiện tại của họ.</p>
        </div>
      </div>
    </div>
  );
}
