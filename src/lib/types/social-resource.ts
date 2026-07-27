export type WorkerProfileStatus =
  | 'LOGIN_REQUIRED' | 'READY' | 'CHECKPOINT' | 'BUSY' | 'OFFLINE' | 'ERROR' | 'DISABLED';
export type FacebookAccountStatus = 'LOGIN_REQUIRED' | 'READY' | 'CHECKPOINT' | 'ERROR' | 'DISABLED';
export type SocialConnectionStatus = 'UNVERIFIED' | 'HEALTHY' | 'DEGRADED' | 'EXPIRED' | 'ERROR';
export type SocialPermissionStatus = 'UNKNOWN' | 'ALLOWED' | 'JOIN_REQUIRED' | 'DENIED';
export type WebhookHealthStatus = 'NOT_APPLICABLE' | 'PENDING' | 'HEALTHY' | 'ERROR';
export type SocialMediaAssetType = 'LOGO' | 'BANNER' | 'RECRUITMENT_IMAGE';

export interface SocialResourceOverview {
  workers: number;
  profiles: number;
  readyProfiles: number;
  facebookAccounts: number;
  resources: number;
  readyResources: number;
  mediaAssets: number;
}

export interface WorkerProfileResource {
  id: string;
  workerDeviceId: string;
  deviceName: string;
  profileKey: string;
  displayName: string;
  status: WorkerProfileStatus;
  lastHealthAt?: string | null;
  busySince?: string | null;
  lastError?: string | null;
  active: boolean;
}

export interface FacebookAccountResource {
  id: string;
  workerProfileId: string;
  externalAccountId: string;
  displayName: string;
  status: FacebookAccountStatus;
  lastVerifiedAt?: string | null;
  lastError?: string | null;
  active: boolean;
}

export interface SocialResource {
  id: string;
  platform: string;
  targetType: string;
  name: string;
  targetUrl?: string | null;
  externalId?: string | null;
  facebookAccountId?: string | null;
  workerProfileId?: string | null;
  connectionStatus: SocialConnectionStatus;
  permissionStatus: SocialPermissionStatus;
  webhookStatus: WebhookHealthStatus;
  approvalRequired: boolean;
  dailyLimit: number;
  cooldownMinutes: number;
  tokenExpiresAt?: string | null;
  lastHealthAt?: string | null;
  healthError?: string | null;
  tags: string[];
  active: boolean;
  ready: boolean;
}

export interface SocialMediaAsset {
  id: string;
  name: string;
  assetType: SocialMediaAssetType;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  active: boolean;
  createdAt: string;
}

export interface ConfigureSocialResourceRequest {
  facebookAccountId?: string | null;
  workerProfileId?: string | null;
  connectionStatus: SocialConnectionStatus;
  permissionStatus: SocialPermissionStatus;
  webhookStatus: WebhookHealthStatus;
  approvalRequired: boolean;
  dailyLimit: number;
  cooldownMinutes: number;
  tokenExpiresAt?: string | null;
  healthError?: string | null;
  tags: string[];
  active: boolean;
}
