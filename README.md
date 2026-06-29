# VTT HRM Dashboard

App này là dashboard nội bộ cho HR/Admin của hệ thống VTT Careers HRM.

## Vai Trò

- Quản lý đăng nhập doanh nghiệp.
- Xem dashboard tuyển dụng.
- Quản lý jobs, applications và pipeline ứng viên.
- Vận hành Social RPA, campaign, social targets và worker devices.
- Cấu hình AI providers, email templates và self-healing.
- Gọi các agent backend như JD Writer, Social Poster, Interview Scheduler và Agent Core.

Không dùng repo này làm career site public cho ứng viên. Career site nằm ở `../vtt-public-portal`.

## Chạy Local

Port đề xuất:

- Backend Spring Boot: `http://localhost:8080` hoặc `http://localhost:8081`
- Worker local sidecar: `http://localhost:3000`
- Dashboard: `http://localhost:3001`

Env thường dùng:

```powershell
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_WORKER_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCKS=false
```

Chạy app:

```powershell
npm run dev -- --port 3001
```

Kiểm tra kỹ thuật:

```powershell
npm run lint
npm run build
```

## Contract API

Dashboard có hai wrapper chính:

- `fetchData<T>()`: dùng cho `BaseResponse`.
- `fetchAgentData<T>()`: dùng cho `AgentResponse`.

Quy tắc:

- `/base/**` dùng `fetchData`.
- `/api/social-targets/**` dùng `fetchData`.
- `/api/job-campaigns/**` dùng `fetchData`.
- `/api/worker-devices/**` dùng `fetchData`.
- `/api/agent/**` dùng `fetchAgentData`, trừ ngoại lệ bên dưới.
- `GET /api/agent/social/interactions` dùng `fetchData` vì backend trả `BaseResponse`.
- Worker sidecar `http://localhost:3000` là Node process riêng, được unwrap linh hoạt trong `worker-device.service.ts`.

Backend contract chi tiết nằm ở:

- `../../DATN_backend/docs/API_CONTRACT.md`
- `../../DATN_backend/docs/FE_INTEGRATION_GUIDE.md`

## Mock Mode

Mock vẫn được giữ để demo offline và dựng golden state.

Bật mock:

```powershell
NEXT_PUBLIC_USE_MOCKS=true
```

Mock registry nằm ở:

- `src/mocks/mock-response-registry.ts`

API client chính vẫn ở:

- `src/lib/api.ts`

## Cấu Trúc Chính

- `src/app/dashboard`: route dashboard.
- `src/components`: UI theo domain.
- `src/lib/services`: nơi duy nhất page/component nên gọi backend.
- `src/lib/types`: DTO/type theo domain.
- `src/mocks`: mock data và mock response registry.

## Nguyên Tắc Khi Sửa

- Đọc backend DTO/controller thật trước khi sửa payload hoặc response type.
- Không gọi backend trực tiếp từ component nếu đã có service.
- Không thêm fallback response kiểu `data ?? payload ?? body` cho backend Spring Boot.
- Không xóa mock nếu chưa có quyết định riêng.
