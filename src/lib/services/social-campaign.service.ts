import { fetchData } from '../api';
import {
  AddCampaignTargetRequest,
  CampaignAnalyticsResponse,
  CampaignPublishResponse,
  CampaignResponse,
  CampaignPlanResponse,
  CampaignLifecycleResponse,
  CampaignTargetResponse,
  CreateCampaignRequest,
  CreateSocialTargetRequest,
  ScanSocialTargetRequest,
  ScanSocialTargetResponse,
  SocialTargetResponse,
  WorkerJobSnapshot,
  PlanCampaignRequest,
  CampaignSlotExecutionPreview,
  CampaignSlotDispatchResult,
  CampaignCommentScanResult,
  CampaignLeadResponse,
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

  static planCampaign(id: string, request: PlanCampaignRequest) {
    return fetchData<CampaignPlanResponse>(`/api/job-campaigns/${id}/plan`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static getLatestPlan(id: string) {
    return fetchData<CampaignPlanResponse>(`/api/job-campaigns/${id}/plan`);
  }

  static approvePlan(id: string, revisionId: string, slotIds: string[] = []) {
    return fetchData<CampaignPlanResponse>(`/api/job-campaigns/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ revisionId, slotIds }),
    });
  }

  static pauseCampaign(id: string) {
    return fetchData<CampaignLifecycleResponse>(`/api/job-campaigns/${id}/pause`, { method: 'POST' });
  }

  static resumeCampaign(id: string) {
    return fetchData<CampaignLifecycleResponse>(`/api/job-campaigns/${id}/resume`, { method: 'POST' });
  }

  static cancelCampaign(id: string) {
    return fetchData<CampaignLifecycleResponse>(`/api/job-campaigns/${id}/cancel`, { method: 'POST' });
  }

  static getExecutionPreview(campaignId: string, slotId: string) {
    return fetchData<CampaignSlotExecutionPreview>(
      `/api/job-campaigns/${campaignId}/slots/${slotId}/execution-preview`,
    );
  }

  static dispatchSlot(campaignId: string, slotId: string) {
    return fetchData<CampaignSlotDispatchResult>(
      `/api/job-campaigns/${campaignId}/slots/${slotId}/dispatch`,
      {
        method: 'POST',
        body: JSON.stringify({ confirmExternalPost: true }),
      },
    );
  }

  static scanSlotComments(campaignId: string, slotId: string, maxComments = 100) {
    return fetchData<CampaignCommentScanResult>(
      `/api/job-campaigns/${campaignId}/slots/${slotId}/comments/scan?maxComments=${maxComments}`,
      { method: 'POST' },
    );
  }

  static getAnalytics(id: string) {
    return fetchData<CampaignAnalyticsResponse>(`/api/job-campaigns/${id}/analytics`);
  }

  static getLeads(id: string) {
    return fetchData<CampaignLeadResponse[]>(`/api/job-campaigns/${id}/leads`);
  }

  static getWorkerJob(id: string) {
    return fetchData<WorkerJobSnapshot>(`/api/worker-jobs/${id}`);
  }
}
