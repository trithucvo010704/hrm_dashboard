export type SocialTargetType = 'FANPAGE' | 'GROUP' | 'WALL' | 'CUSTOM';
export type CampaignStatus = 'DRAFT' | 'PUBLISHED' | string;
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
  contentTemplate?: string | null;
  publishedAt?: string | null;
  targets: CampaignTargetResponse[];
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
