/* eslint-disable @typescript-eslint/no-explicit-any */

// Legacy aggregate types kept for backward compatibility with older pages/components.
// Prefer domain-specific files under `src/lib/types/*` for new code.
// API envelope types for new service code live in `src/lib/types/common.ts`.

// ==========================================
// BATCH 1: Auth & User DTOs
// ==========================================

export interface GoogleLoginRequest {
  idToken: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface AuthUserDto {
  id: string;
  email: string;
  companyName: string;
  avatarUrl: string;
  principalType: 'PLATFORM' | 'TENANT';
  businessId: string | null;
  memberId: string | null;
  roles: Array<'SUPER_ADMIN' | 'ADMIN' | 'USER'>;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
}

export interface DevTokenRequest {
  businessId: string;
}

export interface DevTokenResponse {
  accessToken: string;
  refreshToken?: string;
  businessId: string;
  companyName: string;
  email: string;
  usage: string;
}

export interface Agent {
  id: string;
  name: string;
  model: string;
  status: 'idle' | 'working' | 'error' | 'paused';
  task?: string;
  performance: number;
  avatar: string;
}

export interface Task {
  id: string;
  title: string;
  project: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in-progress' | 'review' | 'done';
  assignedAgentId?: string;
  deadline: string;
}

export interface Stats {
  activeAgents: number;
  ongoingTasks: number;
  successRate: number;
  creditsUsed: number;
  lastUpdate: string;
}

export interface CandidateFunnelStat {
  id: string;
  title: string;
  value: string;
  trendValue?: string;
  trendDirection?: 'up' | 'down';
  progressPercent: number;
  colorClass: string; // tailwind color prefix, e.g., 'primary', 'secondary'
  isSuccessMetric?: boolean;
}

export interface JobPosting {
  id: string;
  title: string;
  type: string; // e.g. "Từ xa • Toàn thời gian"
  salaryRange: string; // e.g. "$160k - $220k"
  statusLabel: string; // e.g. "Hoạt động"
  statusColor: string; // 'secondary' | 'primary' | 'urgent'
  icon: string; // material icon name
  iconColor: string;
  candidateAvatars?: string[];
  extraCandidatesCount?: number;
  isAiSearching?: boolean;
}

export interface Project {
  id: string;
  key: string;
  name: string;
  description: string;
  leaderId?: string;
  category?: string;
  status: 'ACTIVE' | 'PENDING' | 'CLOSED';
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  key: string;
  description: string;
  leaderId?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  key?: string;
  leaderId?: string;
  category?: string;
  status?: 'ACTIVE' | 'PENDING' | 'CLOSED';
}

export interface ApiResponse<T> {
  status: number; // 1 for success, 0 for failure
  data: T | null;
  message: string;
  payload?: {
    error_code?: number;
    [key: string]: any;
  };
}

export interface Epic {
  id: string;
  projectId: string;
  key: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  deadline?: string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface Story {
  id: string;
  projectId: string;
  epicId?: string;
  key: string;
  title: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  deadline?: string;
}

export interface BitbucketRepository {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  workspace: string;
  url: string;
  fullName?: string;
  description?: string;
  isPrivate?: boolean;
  language?: string;
  commitCount?: number;
  prCount?: number;
  updatedAt?: string;
  bitbucketPayload?: any;
}

export interface ProjectRepository {
  id: string;
  projectId: string;
  name: string;
  language: string;
  framework: string;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEpicInput {
  projectId: string;
  key?: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  deadline?: string;
}

export interface CreateStoryInput {
  projectId: string;
  epicId?: string;
  key?: string;
  title: string;
  description: string;
  priority: string;
  deadline?: string;
}

export interface AddRepoInput {
  projectId: string;
  name: string;
  language: string;
  framework: string;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'PLANNED' | 'ACTIVE' | 'COMPLETED';
  goal?: string;
}

export interface CreateSprintInput {
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  goal?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  avatarUrl?: string;
  roles: string[];
  isActive: boolean;
}

export interface AiModel {
  id: string;
  name: string;
  provider: 'GOOGLE' | 'OPENAI' | 'ANTHROPIC' | 'CUSTOM' | string;
  displayName: string;
  active?: boolean;
  baseUrl?: string;
  apiKey?: string;
  createdAt: string;
}

export interface AiEnv {
  id: string;
  name: string;
  provider: 'GOOGLE' | 'OPENAI' | 'ANTHROPIC' | 'CUSTOM' | string;
  productionMode: boolean;
  baseUrl?: string;
  apiKey?: string;
  createdAt: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  storyId?: string;
  key: string;
  title: string;
  description?: string;
  status: 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'NEED_FIX' | 'DONE' | 'CANCELLED';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  storyPoint?: number;
  assigneeId?: string;
  assignee?: string;
  deadline?: string;
  category?: 'API' | 'SERVICE' | 'FUNCTION' | 'FE' | 'MOBILE' | 'DESIGN' | 'DOC' | 'UNKNOWN';
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  projectId: string;
  storyId?: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  storyPoint?: number;
  assigneeId?: string;
  deadline?: string;
  category?: string;
}


export interface ProjectMember extends User {
  role?: string;
  joinedAt?: string;
}
export interface ProjectDocument {
  id: string;
  name: string;
  content: string;
  refType: 'PROJECT' | 'EPIC' | 'STORY' | 'TASK';
  refId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkLog {
  id: string;
  taskId: string;
  storyId?: string;
  userId: string;
  username: string;
  timeSpentHours: number;
  progressPercent: number;
  comment: string;
  loggingAt: string;
}

export interface CreateWorkLogInput {
  taskId: string;
  storyId?: string;
  timeSpentHours: number;
  progressPercent: number;
  comment: string;
  resolved?: boolean;
}

export interface GuidelineDoc {
  id: string;
  level: string;
  name: string;
  description: string;
  content: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGuidelineInput {
  level: string;
  name: string;
  description: string;
  content: string;
}

export interface AgentBrain {
  id: string;
  name: string;
  modelId: string;
  envId: string;
  systemInstruction?: string;
  temperature?: number;
  thinkingLevel?: string;
  mcpServerIds?: string[];
  googleSearch?: boolean;
  includeThoughts?: boolean;
}

export interface Conversation {
  id: string; // Internal compatibility
  conversation_id: string; // From backend
  title: string;
  owner_id: string;
  lastMessage?: string;
  lastActive?: string;
  participants?: string[];
  agentBrainId?: string;
  messages?: Message[] | null;
}

export interface ChatMessagePayload {
  type: 'TEXT' | 'IMAGE' | 'MARKDOWN' | 'JSON' | 'MIXED';
  content: string;
  text?: string; // For compatibility with some API versions
  parts?: ChatMessagePayload[];
}

export interface Message {
  id: string;
  conversation_id: string;
  conversationId?: string; // Fallback for camelCase
  senderId: string;
  sender?: string; // From ChatMessageDto
  recipient?: string; // From ChatMessageDto
  senderName?: string;
  role: string;
  content: string;
  payload?: ChatMessagePayload;
  type?: 'TEXT' | 'IMAGE' | 'MARKDOWN' | 'JSON' | 'MIXED';
  createdAt: string;
}

export interface ChatMessageDto {
  sender: string;
  recipient: string;
  role: string;
  conversation_id: string;
  payload: ChatMessagePayload;
}

export interface CreateConversationInput {
  title: string;
  agentBrainId?: string;
  project_id?: string;
}

export interface CreateAgentConversationInput {
  brain_id: string;
  project_id: string;
}

export interface ReviewRequest {
  id: string;
  requester: string;
  key: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'UNKNOWN' | string;
  reviewer: string;
  refId: string;
  refType: string;
  refKey: string;
  comment: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiSpec {
  id: string;
  projectId: string;
  storyId?: string;
  taskId?: string;
  key: string;
  storyKey?: string;
  name: string;
  endpoint: string;
  content: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbTableSpec {
  id: string;
  projectId: string;
  projectKey: string;
  tableName: string;
  content: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewComment {
  id: string;
  key: string;
  ownerId: string;
  reviewer: string;
  refId: string;
  refType: 'EPIC' | 'STORY';
  refKey: string;
  title: string;
  comment: string;
  status: 'APPROVED' | 'REJECTED' | 'UNKNOWN' | string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobListItem {
  id: string;
  title: string;
  department: string;
  location: string;
  category: string;
  status: 'Hoạt động' | 'Bản nháp' | 'Đã đóng';
  statusColor: 'secondary' | 'text-muted' | 'error' | 'primary';
  applications: number;
  applicationTrend: string;
  applicationTrendColor: 'secondary' | 'text-muted' | 'primary' | 'error';
  rounds: number;
  icon: string;
  iconBgColor: string;
  iconTextColor: string;
}

export interface JobStat {
  label: string;
  value: string;
  trend?: string;
  trendIcon?: string;
  trendColor?: string;
  badge?: string;
  badgeColor?: string;
}

export interface JobRoundRequest {
  roundIndex: number;
  roundName: string;
}

export interface CreateJobRequest {
  title: string;
  description: string; // Markdown combined string
  location?: string;
  salaryFrom?: number;
  salaryTo?: number;
  workTime?: string;
  yoe?: number;
  vacancyCount?: number;
  unit?: string;
  roundCount: number;
  categoryId?: string;
  deadline?: string;
  rounds?: JobRoundRequest[];
}

export interface JobDto {
  id: string;
  title: string;
  description: string;
  location: string;
  salaryFrom: number | null;
  salaryTo: number | null;
  unit: string;
  workTime: string;
  status: string;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deadline: string | null;
  applyUrl: string;
  roundCount: number;
  yoe: number | null;
  vacancyCount: number;
  categoryId: string | null;
}
export enum ApplicationStatusEnum {
  NEW = 'NEW',
  IN_PROCESS = 'IN_PROCESS',
  PASS = 'PASS',
  FAIL = 'FAIL'
}

export interface ApplicationListItemResponse {
  id: string;
  candidateEmail: string;
  candidateFullName: string;
  status: ApplicationStatusEnum;
  currentRoundIndex: number;
  totalRounds: number;
  submittedAt: string;
  candidateAvatar?: string;
  candidatePhone?: string;
}

// ==========================================
// BATCH 3: Social RPA & AI Settings DTOs
// ==========================================

export interface SocialInteraction {
  id: string;
  source: "FACEBOOK_COMMENT" | "FACEBOOK_INBOX" | "WEB_QA";
  sourceId: string;
  userName: string;
  content: string;
  aiResponse?: string;
  intentSummary?: string;
  isHandled: boolean;
  jobPostId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostRequest {
  jobId: string;
  jdContent?: string;
  jdTitle?: string;
  location?: string;
  salary?: string;
  applyUrl?: string;
  targetUrls: string[];
  draftOnly: boolean;
}

export interface AIProvider {
  id: string;
  name: string;
  code: string;
  status: "Active" | "Inactive" | "Unconfigured" | "Error";
  keyPrefix: string;
}

// ==========================================
// BATCH 2: Job & Agent DTOs
// ==========================================

export interface AgentResponse<T> {
  success: boolean;
  agentName: string;
  message: string;
  data: T;
  processingTimeMs: number;
}

export interface JdGenerateRequest {
  businessId?: string;
  jobId?: string;
  existingDescription?: string;
  rawRequest?: string;
  keyword: string;
  level: string;
  vacancyCount?: number;
  jobType: string;
  industry?: string;
  additionalRequirements?: string;
  salaryRange?: string;
  location?: string;
  language?: string;
}

export interface JdGenerateResponse {
  title: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  skills: string[];
  suggestedRounds: { roundIndex: number; roundName: string }[];
}

export interface JobListItemResponse {
  id: string;
  title: string;
  location: string;
  salaryFrom: number;
  salaryTo: number;
  workTime: string;
  yoe: number;
  vacancyCount: number;
  unit: string;
  roundCount: number;
  status: string; // ACTIVE, INACTIVE, CLOSED, EXPIRED
  publishedAt: string;
  deadline: string;
  applyUrl: string;
  categoryId: string;
  categoryName: string;
  createdAt: string;
}
