import { fetchData } from '../api';
import {
  AddCampaignTargetRequest,
  CampaignAnalyticsResponse,
  CampaignPublishResponse,
  CampaignResponse,
  CampaignTargetResponse,
  CreateCampaignRequest,
  CreateSocialTargetRequest,
  ScanSocialTargetRequest,
  ScanSocialTargetResponse,
  SocialTargetResponse,
  WorkerJobSnapshot,
} from '../types/social-campaign';

export class SocialCampaignService {
  static listTargets() {
    return fetchData<SocialTargetResponse[]>('/api/social-targets');
  }

  static createTarget(request: CreateSocialTargetRequest) {
    return fetchData<SocialTargetResponse>('/api/social-targets', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static scanTarget(targetId: string, request: ScanSocialTargetRequest = {}) {
    return fetchData<ScanSocialTargetResponse>(`/api/social-targets/${targetId}/scan`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static listCampaigns() {
    return fetchData<CampaignResponse[]>('/api/job-campaigns');
  }

  static createCampaign(request: CreateCampaignRequest) {
    return fetchData<CampaignResponse>('/api/job-campaigns', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static getCampaign(id: string) {
    return fetchData<CampaignResponse>(`/api/job-campaigns/${id}`);
  }

  static addCampaignTarget(campaignId: string, request: AddCampaignTargetRequest) {
    return fetchData<CampaignTargetResponse>(`/api/job-campaigns/${campaignId}/targets`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static publishCampaign(id: string) {
    return fetchData<CampaignPublishResponse>(`/api/job-campaigns/${id}/publish`, {
      method: 'POST',
    });
  }

  static getAnalytics(id: string) {
    return fetchData<CampaignAnalyticsResponse>(`/api/job-campaigns/${id}/analytics`);
  }

  static getWorkerJob(id: string) {
    return fetchData<WorkerJobSnapshot>(`/api/worker-jobs/${id}`);
  }
}
