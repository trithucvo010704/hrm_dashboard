import { fetchData } from '../api';
import { PageResponse } from '../types/common';
import {
  ApplicationCvAccessResponse,
  ApplicationListItemResponse,
  ApplicationResponse,
  ApplicationStatusEnum,
  EvaluateRoundRequest,
  EvaluateRoundResponse,
  RoundStatusResponse,
} from '../types/application';

export class ApplicationService {
  static async getApplications(params: {
    page?: number;
    limit?: number;
    jobId?: string;
    status?: ApplicationStatusEnum;
  } = {}) {
    const query = new URLSearchParams({
      page: String(params.page ?? 1),
      limit: String(params.limit ?? 50),
    });
    if (params.jobId) query.set('jobId', params.jobId);
    if (params.status) query.set('status', params.status);

    const response = await fetchData<PageResponse<ApplicationListItemResponse>>(`/base/applications?${query.toString()}`);
    return {
      content: response.data ?? [],
      totalPages: response.last_page ?? 1,
      totalElements: response.total ?? 0,
    };
  }

  static async getByJob(jobId: string, page = 1, limit = 50) {
    const response = await fetchData<PageResponse<ApplicationListItemResponse>>(
      `/base/applications/job/${jobId}?page=${page}&limit=${limit}`,
    );
    return {
      content: response.data ?? [],
      totalPages: response.last_page ?? 1,
      totalElements: response.total ?? 0,
    };
  }

  static getById(id: string) {
    return fetchData<ApplicationResponse>(`/base/applications/${id}`);
  }

  /**
   * Returns metadata for the authenticated CV proxy. The wire endpoint and its
   * `url` field retain their legacy names for Backend compatibility; the URL
   * must still be fetched with a Bearer token.
   */
  static getCvAccess(id: string) {
    return fetchData<ApplicationCvAccessResponse>(`/base/applications/${id}/cv-url`);
  }

  static evaluate(id: string, request: EvaluateRoundRequest) {
    return fetchData<EvaluateRoundResponse>(`/base/applications/${id}/evaluate`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static getRoundHistory(id: string) {
    return fetchData<RoundStatusResponse[]>(`/base/applications/${id}/rounds`);
  }
}
