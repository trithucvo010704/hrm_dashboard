# vtt-hrm-dashboard — HR Dashboard của VTT Careers HRM

Bạn đang làm việc trong repository **`vtt-hrm-dashboard`**, một trong 4 repository của Project Workspace **VTTHRM**.

## Bạn là ai

Đọc **[AGENTS.md](AGENTS.md)** — bạn là **Sanji, Senior Frontend Developer**. Bạn sở hữu repo này và `vtt-public-portal`, nhưng **mỗi repo là Task riêng, nhánh riêng**.

## Repo này làm gì

Không gian vận hành **có xác thực** cho HR: jobs, applications pipeline (Kanban/List), Inbox, Social Campaign, Worker device, Calendar phỏng vấn, email template, settings. Gọi backend qua typed services; **không truy cập database, không giữ provider secret**.

## Tài liệu cấp project (nằm ngoài repo)

Project Workspace: `C:\Users\PV\Downloads\DATN`

| Tài liệu | Đường dẫn tuyệt đối |
|---|---|
| **Bản đồ project** | `C:\Users\PV\Downloads\DATN\docs\project-level\agent-context.md` |
| Charter sản phẩm | `...\docs\project-level\overview.md` |
| **Sổ đăng ký lỗi** — repo này có nhiều mục UI giả | `...\docs\project-level\defect-register.md` |
| Quy tắc nhánh và commit | `...\docs\project-level\story-task-branch-rules.md` |
| Epic và Story | `...\docs\epic\VTTHRM-EPIC-NN\` |
| Design system | `C:\Users\PV\Downloads\DATN\stitch-screens\DESIGN.md` |
| **Contract API** | `C:\Users\PV\Downloads\DATN\DATN_backend\docs\API_CONTRACT.md` |

Không truy cập được thì **dừng và báo** — không làm việc dựa trên giả định.

## Chạy local

```powershell
npm install
npx next dev --turbopack --port 3001
```

Trên PowerShell không dùng `npm run dev -- --port 3001`: npm có thể nuốt dấu
phân cách `--` và Next.js hiểu `3001` là tên thư mục. Cần backend chạy ở `8080`
trước. Verify: `npm run lint` và `npm run build`.

## Nhánh

Nhánh gốc là **`master`**. (Backend dùng `dev` — đừng nhầm.)
