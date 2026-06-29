import { SocialInteraction, AIProvider } from "@/lib/types";

export const mockSocialInteractions: SocialInteraction[] = [
  {
    id: "1",
    source: "FACEBOOK_COMMENT",
    sourceId: "fb_12345",
    userName: "Trần Anh Tú",
    content: "Cho mình hỏi vị trí Senior Frontend còn tuyển không admin? Lương thưởng thế nào ạ?",
    aiResponse: "Chào bạn Trần Anh Tú, vị trí Senior Frontend hiện vẫn đang nhận hồ sơ bạn nhé. Mức lương cho vị trí này lên đến 45M + Thưởng dự án. Bạn có thể xem chi tiết và ứng tuyển tại link...",
    intentSummary: "Hỏi thông tin tuyển dụng & Lương",
    isHandled: true,
    jobPostId: "job_frontend",
    createdAt: "2026-06-25T09:15:00Z",
    updatedAt: "2026-06-25T09:16:00Z"
  },
  {
    id: "2",
    source: "WEB_QA",
    sourceId: "web_888",
    userName: "Nguyen Mai",
    content: "Mình vừa nộp CV hôm qua, bao giờ thì có kết quả vòng lọc hồ sơ ạ?",
    aiResponse: "Cảm ơn Mai đã quan tâm. Thời gian lọc hồ sơ thường diễn ra trong vòng 3-5 ngày làm việc. Hệ thống sẽ gửi email tự động cập nhật trạng thái cho bạn nhé.",
    intentSummary: "Hỏi tiến độ hồ sơ",
    isHandled: true,
    createdAt: "2026-06-25T08:30:00Z",
    updatedAt: "2026-06-25T08:31:00Z"
  },
  {
    id: "3",
    source: "FACEBOOK_INBOX",
    sourceId: "fb_inbox_1",
    userName: "Lê Hưng",
    content: "Cty ở quận nào vậy ạ?",
    aiResponse: "",
    intentSummary: "Hỏi địa chỉ",
    isHandled: false,
    createdAt: "2026-06-25T07:20:00Z",
    updatedAt: "2026-06-25T07:20:00Z"
  }
];

export const mockAiProviders: AIProvider[] = [
  {
    id: "1",
    name: "OpenAI API",
    code: "OPENAI",
    status: "Active",
    lastUsed: "2 mins ago",
    latency: "42ms",
    keyPrefix: "sk-proj-4M2...9X3k"
  },
  {
    id: "2",
    name: "Google Gemini",
    code: "GEMINI",
    status: "Active",
    lastUsed: "14 mins ago",
    latency: "58ms",
    keyPrefix: "AIzaSyB-HqW...kL2p"
  },
  {
    id: "3",
    name: "Anthropic Claude",
    code: "ANTHROPIC",
    status: "Inactive",
    lastUsed: "2 days ago",
    latency: "-",
    keyPrefix: "sk-ant-api0...2A3"
  }
];
