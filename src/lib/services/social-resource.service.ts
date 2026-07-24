import { fetchData } from '../api';
import {
  ConfigureSocialResourceRequest,
  FacebookAccountResource,
  SocialMediaAsset,
  SocialMediaAssetType,
  SocialResource,
  SocialResourceOverview,
  WorkerProfileResource,
} from '../types/social-resource';

export class SocialResourceService {
  static overview() {
    return fetchData<SocialResourceOverview>('/api/social-resources/overview');
  }

  static listProfiles() {
    return fetchData<WorkerProfileResource[]>('/api/social-resources/profiles');
  }

  static createProfile(request: { workerDeviceId: string; profileKey: string; displayName: string }) {
    return fetchData<WorkerProfileResource>('/api/social-resources/profiles', {
      method: 'POST', body: JSON.stringify(request),
    });
  }

  static listAccounts() {
    return fetchData<FacebookAccountResource[]>('/api/social-resources/accounts');
  }

  static createAccount(request: { workerProfileId: string; externalAccountId: string; displayName: string; confirmedCurrentSession: boolean }) {
    return fetchData<FacebookAccountResource>('/api/social-resources/accounts', {
      method: 'POST', body: JSON.stringify(request),
    });
  }

  static listResources() {
    return fetchData<SocialResource[]>('/api/social-resources/targets');
  }

  static configureResource(id: string, request: ConfigureSocialResourceRequest) {
    return fetchData<SocialResource>(`/api/social-resources/targets/${encodeURIComponent(id)}`, {
      method: 'PUT', body: JSON.stringify(request),
    });
  }

  static preflightResource(id: string) {
    return fetchData<{ workerJobId: string; targetId: string; status: string }>(
      `/api/social-targets/${encodeURIComponent(id)}/preflight`,
      { method: 'POST' },
    );
  }

  static listMediaAssets() {
    return fetchData<SocialMediaAsset[]>('/api/social-resources/media-assets');
  }

  static createMediaAsset(request: {
    name: string;
    assetType: SocialMediaAssetType;
    storageKey: string;
    mimeType: string;
    sizeBytes: number;
  }) {
    return fetchData<SocialMediaAsset>('/api/social-resources/media-assets', {
      method: 'POST', body: JSON.stringify(request),
    });
  }
}
