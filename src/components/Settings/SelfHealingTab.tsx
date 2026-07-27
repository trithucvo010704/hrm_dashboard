import React from "react";
import { CircleAlert, FileClock, Shield } from "lucide-react";

export default function SelfHealingTab() {
  return (
    <div className="animate-in space-y-8 fade-in duration-300">
      <div>
        <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800">
          <Shield className="h-6 w-6 text-slate-600" aria-hidden="true" /> Trạng thái vận hành Agent
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Khu vực này chỉ hiển thị dữ liệu giám sát và phục hồi khi backend cung cấp nguồn dữ liệu vận hành.
        </p>
      </div>

      <section
        aria-labelledby="self-healing-unavailable-title"
        className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/60"
      >
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-amber-200 bg-white text-amber-700">
            <CircleAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h4 id="self-healing-unavailable-title" className="text-lg font-black text-slate-900">
              Chưa có dữ liệu Self-Healing
            </h4>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700">
              Backend hiện chưa cung cấp API cho tình trạng tổng thể, lịch sử sự cố hoặc thao tác chạy phục hồi.
              Vì vậy Dashboard không thể xác nhận hệ thống đang khỏe và không cung cấp nút quét mô phỏng.
            </p>
            <div className="mt-4 flex items-start gap-2 border-t border-amber-200 pt-4 text-sm text-slate-600">
              <FileClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                Khi có nguồn telemetry thật, khu vực này mới hiển thị thời điểm, kết quả và bằng chứng của từng lần xử lý.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
