# VTT Careers HRM — HR Dashboard

> Không gian vận hành thống nhất để HR tạo tin tuyển dụng, quản lý pipeline và phản hồi ứng viên.<br>
> A connected workspace for creating jobs, operating candidate pipelines, and responding to applicants.

[Tiếng Việt](#tiếng-việt) · [English](#english) · [Live Demo](https://hrm.votrithuc.click) · [Candidate Portal](https://jobs.votrithuc.click) · [Yêu cầu demo & triển khai](https://github.com/trithucvo010704)

**Repositories:** [Backend API](https://github.com/trithucvo010704/DATN_backend) · [HR Dashboard](https://github.com/trithucvo010704/hrm_dashboard) · [Candidate Portal](https://github.com/trithucvo010704/candidate_portal) · [RPA Worker](https://github.com/trithucvo010704/worker_automation)

## Tiếng Việt

### Vì sao cần Dashboard này?

Dashboard là trung tâm điều khiển Version 1 của VTT Careers HRM, không chỉ là một bảng Kanban ứng viên. Từ đây HR giao AI tạo JD, duyệt tin tuyển dụng, điều phối Worker đăng bài vào Facebook Group, theo dõi hồ sơ nhiều vòng và dùng Interview Scheduler để lưu lịch, gửi thư mời, tạo thông báo. AI xử lý phần việc lặp lại; HR giữ quyền duyệt và quyết định cuối cùng.

| Pain point | Giá trị Dashboard mang lại |
|---|---|
| Viết JD mất thời gian | AI tạo bản nháp; HR chỉnh sửa và quyết định khi nào publish |
| Không nhìn thấy toàn bộ pipeline | Kanban/List thể hiện ứng viên qua từng giai đoạn tuyển dụng |
| Hồ sơ, CV và đánh giá bị phân tán | Candidate Drawer tập trung CV, tổng quan, đánh giá và nhận xét |
| Q&A ứng viên dễ bị bỏ sót | Inbox nhận Web Q&A và gửi phản hồi HR về Portal |
| Email thiếu nhất quán | HR dùng template SYSTEM hoặc clone thành COMPANY override |
| Đăng tin vào từng cộng đồng mất thời gian | Chiến dịch giao Worker thực thi trên các Facebook Group đã cấu hình |
| Lập lịch và gửi thư mời rời rạc | Interview Scheduler kết nối application, lịch, email và thông báo |

### Tính năng chính

- Đăng nhập doanh nghiệp và dashboard vận hành.
- Tạo, chỉnh sửa, cấu hình, lưu nháp và publish tin tuyển dụng.
- AI-assisted JD Writer với preview; HR vẫn là người phê duyệt.
- Applications Kanban/List responsive và pipeline nhiều vòng.
- Candidate Drawer với hồ sơ, CV fallback, lịch sử đánh giá và nhận xét.
- Inbox timeline, draft riêng theo hội thoại, delivery state, SSE reconnect và polling fallback.
- Quản lý email template SYSTEM/COMPANY.
- Responsive UI và accessible controls trong các luồng đã audit.

### Vị trí trong hệ thống

```mermaid
flowchart LR
    Candidate["Candidate Portal"] --> API["Backend API"]
    HR["HR Dashboard\nRepository này"] --> API
    API --> Data["PostgreSQL · Redis"]
    API --> Providers["AI · Email · Social"]
    API --> Worker["RPA Worker"]
    Worker --> Groups["Facebook Groups"]
    API -. "SSE" .-> HR
```

Repository này là client có xác thực dành cho HR. Dashboard gọi backend qua typed services; không truy cập database, không lưu provider secret và không thay thế hành trình ứng viên công khai.

### Luồng sản phẩm

```text
Tạo hoặc sinh JD → HR review và publish job
→ Điều phối Worker đăng bài vào Facebook Group và nhận kết quả quét
→ Tiếp nhận application → AI + HR đánh giá ứng viên qua nhiều vòng
→ Lập lịch, gửi thư mời → Phản hồi ứng viên và theo dõi toàn bộ tiến độ
```

### Version 1 và định hướng Version 2

- **Version 1 đã khóa phạm vi:** AI JD Writer; publish job; campaign Facebook Group; Worker đăng/quét bài, comment và reply bất đồng bộ; comment/lead → link apply → pipeline; Candidate Portal; pipeline nhiều vòng; Inbox; lịch phỏng vấn; email; Google Calendar/Meet; ứng viên xác nhận, đổi lịch hoặc từ chối.
- **Version 2 dự kiến:** quảng cáo tuyển dụng có tối ưu chiến dịch, tự động tạo website tuyển dụng theo thương hiệu và phân tích hiệu quả nguồn ứng viên/nội dung.

Messenger inbox, Zalo, quảng cáo trả phí và website tuyển dụng tự sinh không thuộc Version 1.

### Trạng thái hiện tại

**Đã triển khai và kiểm chứng**

- Create JD, Job Detail và quản lý tin tuyển dụng.
- Applications Kanban/List và Candidate Drawer responsive.
- CV viewer có xác thực, error state và download fallback.
- Inbox reply kết nối ngược về Candidate Portal.
- Social Resource Manager, campaign lifecycle, Worker/device/profile và trạng thái job bất đồng bộ.
- Interview Scheduler, nhiều người phỏng vấn, email và Google Calendar/Meet.
- Quản lý email template SYSTEM/COMPANY.
- Đã kiểm tra responsive, accessibility, lint, typecheck và production build.

**Giới hạn**

- Facebook provider cần cấu hình môi trường hợp lệ.
- Messenger và Zalo chưa được mô tả là production-ready.
- Mock mode phục vụ demo offline, không phải bằng chứng production integration.

### Công nghệ

- Next.js 15.5, React 19, TypeScript 5.
- Tailwind CSS 4, Base UI, Lucide React.
- Axios/fetch service layer, Google OAuth client và SSE.

### Chạy local

```powershell
npm install
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"
$env:NEXT_PUBLIC_WORKER_URL="http://localhost:3000"
$env:NEXT_PUBLIC_USE_MOCKS="false"
npm run dev -- --port 3001
```

```powershell
npm run lint
npm run build
```

### Cấu trúc dự án

- `src/app/dashboard`: route có xác thực dành cho HR.
- `src/components`: UI component theo domain.
- `src/lib/services`: lớp tích hợp backend.
- `src/lib/types`: API/domain contract có type rõ ràng.
- `src/mocks`: golden demo state được bật tường minh.

Business rules và API behavior phải được đối chiếu tại [Backend API repository](https://github.com/trithucvo010704/DATN_backend).

### Demo và mua/triển khai

- [Live HR Dashboard](https://hrm.votrithuc.click)
- [Trải nghiệm ứng viên](https://jobs.votrithuc.click)
- [Yêu cầu tài khoản demo, mua quyền triển khai hoặc tích hợp cho doanh nghiệp](https://github.com/trithucvo010704)

Hiện chưa có checkout thật. Không thanh toán qua màn hình pricing/mock. Việc triển khai thương mại được trao đổi trực tiếp với maintainer.

### Bản quyền

Dự án chưa công bố public license. Hãy liên hệ maintainer trước khi tái sử dụng, phân phối hoặc triển khai thương mại.

---

## English

### Why this dashboard?

This Dashboard is the Version 1 control center for VTT Careers HRM, not merely a candidate Kanban board. HR can ask AI to draft a JD, approve the job, orchestrate a Worker that posts to Facebook Groups, manage multi-round applications, and use the Interview Scheduler to persist schedules, send invitations, and create notifications. AI handles repeatable work while HR retains final control.

| Pain point | Dashboard value |
|---|---|
| Job descriptions take time to structure | AI creates a draft; HR edits and decides when to publish |
| Pipeline state is hard to see | Kanban and List views show candidates across hiring stages |
| CVs and evaluations are scattered | Candidate Drawer combines CV, overview, evaluation, and notes |
| Candidate questions are missed | Inbox receives Web Q&A and returns HR replies to the portal |
| Recruitment email is inconsistent | HR can use SYSTEM templates or clone a COMPANY override |
| Posting into each community is repetitive | Campaigns dispatch the Worker against configured Facebook Groups |
| Scheduling and invitation email are disconnected | Interview Scheduler connects the application, schedule, email, and notification |

### Key capabilities

- Business sign-in and operational dashboard.
- Draft, edit, configure, and publish jobs.
- AI-assisted JD Writer with preview and human approval.
- Responsive Applications Kanban/List and multi-round pipeline.
- Candidate profile, CV fallback, evaluation history, and notes.
- Inbox timelines, per-conversation drafts, reply states, SSE reconnect, and polling fallback.
- SYSTEM/COMPANY email template management.
- Responsive and accessible controls across audited workflows.

### System role

```mermaid
flowchart LR
    Candidate["Candidate Portal"] --> API["Backend API"]
    HR["HR Dashboard\nThis repository"] --> API
    API --> Data["PostgreSQL · Redis"]
    API --> Providers["AI · Email · Social"]
    API --> Worker["RPA Worker"]
    Worker --> Groups["Facebook Groups"]
    API -. "SSE" .-> HR
```

This repository is the authenticated HR client. It consumes backend contracts through typed services; it does not access the database, store provider secrets, or serve the public candidate journey.

### Product workflow

```text
Create or generate a JD → Review and publish a job
→ Dispatch the Worker to Facebook Groups and receive scan results
→ Receive applications → AI + HR evaluate candidates across rounds
→ Schedule interviews and send invitations → Respond and track progress end to end
```

### Version 1 and Version 2 direction

- **Frozen Version 1 scope:** AI JD Writer; job publishing; Facebook Group campaigns; asynchronous Worker posting/scanning/comment replies; comment/lead → application link → pipeline; Candidate Portal; multi-round pipeline; Inbox; interview scheduling; email; Google Calendar/Meet; and candidate confirmation, reschedule, or decline.
- **Planned Version 2:** optimized recruitment advertising, automatic branded recruitment-site generation, and source/content/campaign performance analytics.

Messenger inbox, Zalo, paid advertising, and automatically generated recruitment websites are outside Version 1.

### Current status

**Implemented and verified**

- Create JD, job detail, and job management.
- Applications Kanban/List and responsive Candidate Drawer.
- Authenticated CV viewer with error and download fallback.
- Inbox reply flow connected to the Candidate Portal.
- Social Resource Manager, campaign lifecycle, Worker/device/profile, and asynchronous job states.
- Interview Scheduler, multiple interviewers, email, and Google Calendar/Meet.
- SYSTEM/COMPANY email template management.
- Responsive breakpoint, accessibility, lint, typecheck, and production-build verification.

**Limitations**

- Facebook provider actions require valid environment configuration.
- Messenger and Zalo are not presented as production-ready.
- Mock mode supports offline demonstrations; it is not evidence of a production integration.

### Technology

- Next.js 15.5, React 19, TypeScript 5.
- Tailwind CSS 4, Base UI, Lucide React.
- Axios/fetch service layer, Google OAuth client, and SSE.

### Local development

```powershell
npm install
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"
$env:NEXT_PUBLIC_WORKER_URL="http://localhost:3000"
$env:NEXT_PUBLIC_USE_MOCKS="false"
npm run dev -- --port 3001
```

```powershell
npm run lint
npm run build
```

### Project structure

- `src/app/dashboard`: authenticated HR routes.
- `src/components`: domain UI components.
- `src/lib/services`: backend integration layer.
- `src/lib/types`: typed API/domain contracts.
- `src/mocks`: explicit golden demo state.

Business rules and API behavior must be checked against the [Backend API repository](https://github.com/trithucvo010704/DATN_backend).

### Demo and commercial deployment

- [Live HR Dashboard](https://hrm.votrithuc.click)
- [Candidate experience](https://jobs.votrithuc.click)
- [Request demo access, product licensing, or commercial deployment](https://github.com/trithucvo010704)

There is no real checkout flow yet. Do not submit payment through mock pricing UI. Commercial deployment is arranged directly with the maintainer.

### License

No public license has been declared. Contact the maintainer before reuse, redistribution, or commercial deployment.
