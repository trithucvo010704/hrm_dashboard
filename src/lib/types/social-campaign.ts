export type SocialTargetType = 'FANPAGE' | 'GROUP' | 'WALL' | 'CUSTOM';
export type CampaignStatus = 'DRAFT' | 'PUBLISHED' | string;
export type CampaignApprovalMode = 'WHOLE_PLAN' | 'PER_SLOT';
export type CampaignRevisionStatus = 'DRAFT' | 'IN_REVIEW' | 'APPROVED' | 'SUPERSEDED';
export type CampaignSlotStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'DISPATCHED'
  | 'RUNNING'
  | 'PENDING_APPROVAL'
  | 'POSTED'
  | 'VERIFY_FAILED'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELLED';
export type CampaignTargetStatus =
  | 'READY'
  | 'DISPATCHED'
  | 'PENDING_DEVICE'
  | 'PENDING_WORKER'
  | 'QUEUED'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'SKIPPED_INACTIVE'
  | string;

export interface CreatePairingCodeRequest {
  deviceLabel?: string;
}

export interface PairingCodeResponse {
  code: string;
  expiresAt: string;
  ttlSeconds: number;
}

export interface WorkerDeviceResponse {
  id: string;
  deviceUid: string;
  deviceName?: string | null;
  platform?: string | null;
  appVersion?: string | null;
  status: string;
  profileReady: boolean;
  profileMessage?: string | null;
  lastSeenAt?: string | null;
  revokedAt?: string | null;
}

export interface WorkerPairStatus {
  paired: boolean;
  backendUrl?: string;
  backendWsUrl?: string;
  backendDeviceId?: string;
  localDeviceUid?: string;
  deviceName?: string;
}

export interface WorkerHealth {
  status?: string | number;
  service?: string;
  uptime?: number;
  message?: string;
}

export interface WorkerProfileStatus {
  status?: string | number;
  pairing?: WorkerPairStatus;
  profilePath?: string;
  profileExists?: boolean;
  hasCookies?: boolean;
  message?: string;
}

export interface CreateSocialTargetRequest {
  platform?: string;
  targetType: SocialTargetType;
  name: string;
  targetUrl?: string;
  externalId?: string;
  accessToken?: string;
  active?: boolean;
}

export interface ScanSocialTargetRequest {
  maxPosts?: number;
  maxDurationSeconds?: number;
  maxEmptyScrollRounds?: number;
  scrollDelayMs?: number;
  scrollStepRatio?: number;
}

export interface ScanSocialTargetResponse {
  workerJobId: string;
  status: string;
  targetId: string;
  targetUrl: string;
}

export interface SocialTargetResponse {
  id: string;
  platform: string;
  targetType: SocialTargetType;
  name: string;
  targetUrl?: string | null;
  externalId?: string | null;
  active: boolean;
  hasAccessToken: boolean;
  connectionStatus: 'UNVERIFIED' | 'HEALTHY' | 'DEGRADED' | 'EXPIRED' | 'ERROR' | string;
  permissionStatus: 'UNKNOWN' | 'ALLOWED' | 'DENIED' | string;
  readyForCampaign: boolean;
  readinessMessage?: string | null;
  createdAt?: string | null;
}

export interface CreateCampaignRequest {
  jobId: string;
  name: string;
  contentTemplate?: string;
}

export interface AddCampaignTargetRequest {
  socialTargetId: string;
  contentOverride?: string;
}

export interface CampaignTargetResponse {
  id: string;
  socialTargetId: string;
  targetName: string;
  targetType: SocialTargetType;
  targetUrl?: string | null;
  status: CampaignTargetStatus;
  sourceCode?: string | null;
  trackingUrl?: string | null;
  workerJobId?: string | null;
  postedUrl?: string | null;
  lastError?: string | null;
  publishedAt?: string | null;
}

export interface CampaignResponse {
  id: string;
  jobId: string;
  jobTitle: string;
  name: string;
  status: CampaignStatus;
  campaignType?: 'MANUAL' | 'ADVERTISING';
  scheduleStart?: string | null;
  scheduleEnd?: string | null;
  timezone?: string | null;
  postsPerDay?: number | null;
  approvalStatus?: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  approvalMode?: CampaignApprovalMode;
  contentTemplate?: string | null;
  publishedAt?: string | null;
  targets: CampaignTargetResponse[];
}

export interface PostingWindowRequest {
  daysOfWeek?: string[];
  startTime: string;
  endTime: string;
}

export interface PlanCampaignRequest {
  scheduleStart: string;
  scheduleEnd: string;
  timezone: string;
  postsPerDay: number;
  minSpacingMinutes: number;
  postingWindows: PostingWindowRequest[];
  excludedDates: string[];
  socialTargetIds: string[];
  tone?: string;
  goal?: string;
  contentInstructions?: string;
  mediaAssetId?: string;
  approvalMode: CampaignApprovalMode;
}

export interface CampaignPlanSlotResponse {
  id: string;
  slotKey: string;
  socialTargetId: string;
  targetName: string;
  scheduledAt: string;
  content: string;
  rationale?: string | null;
  warnings: string[];
  status: CampaignSlotStatus;
  trackingUrl?: string | null;
  sortOrder: number;
  workerJobId?: string | null;
  postedUrl?: string | null;
  lastError?: string | null;
}

export interface CampaignPlanResponse {
  campaignId: string;
  revisionId: string;
  revisionNumber: number;
  revisionStatus: CampaignRevisionStatus;
  approvalMode: CampaignApprovalMode;
  scheduleStart: string;
  scheduleEnd: string;
  timezone: string;
  postsPerDay: number;
  warnings: string[];
  slots: CampaignPlanSlotResponse[];
}

export interface CampaignLifecycleResponse {
  campaignId: string;
  status: string;
  affectedSlots: number;
}

export interface CampaignSlotExecutionPreview {
  campaignId: string;
  campaignName: string;
  jobTitle: string;
  slotId: string;
  status: CampaignSlotStatus;
  scheduledAt: string;
  content: string;
  trackingUrl?: string | null;
  targetName: string;
  targetType: SocialTargetType;
  targetUrl: string;
  workerProfileName?: string | null;
  facebookAccountName?: string | null;
  workerDeviceName?: string | null;
  workerJobId?: string | null;
  postedUrl?: string | null;
  lastError?: string | null;
}

export interface CampaignSlotDispatchResult {
  slotId: string;
  status: CampaignSlotStatus;
  workerJobId?: string | null;
}

export interface CampaignCommentScanResult {
  slotId: string;
  workerJobId: string;
  workerJobStatus: string;
}

export interface CampaignPublishResponse {
  campaignId: string;
  status: CampaignStatus;
  targets: CampaignTargetResponse[];
}

export interface CampaignSourceAnalyticsResponse {
  campaignTargetId: string;
  sourceCode?: string | null;
  targetName: string;
  targetType: SocialTargetType;
  status: CampaignTargetStatus;
  clicks: number;
  leads: number;
  applies: number;
  conversionRate: number;
}

export interface CampaignAnalyticsResponse {
  campaignId: string;
  clicks: number;
  leads: number;
  applies: number;
  conversionRate: number;
  sources: CampaignSourceAnalyticsResponse[];
}

export interface CampaignLeadResponse {
  id: string;
  status: string;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  sourceCode?: string | null;
  targetName?: string | null;
  candidateId?: string | null;
  applicationId?: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface WorkerJobSnapshot {
  jobId: string;
  type: string;
  status: string;
  targetUrl?: string | null;
  resultJson?: string | null;
  errorMessage?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  campaignTargetId?: string | null;
  postedUrl?: string | null;
}
