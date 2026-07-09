import { fetchData } from '../api';
import { PageResponse } from '../types/common';
import {
  CreateJobRequest,
  CreateJobResponse,
  JobListItemResponse,
  JobRoundRequest,
  JobResponse,
  JobStatsResponse,
  UpdateJobRequest,
} from '../types/job';

export class JobService {
  /**
   * Get paginated job list with optional filters
   */
  static async getJobs(
    page: number = 1,
    limit: number = 10,
    status?: string,
    keyword?: string
  ) {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (status) params.append('status', status);
    if (keyword) params.append('keyword', keyword);

    // Endpoint returns BasePagination format from Backend
    const response = await fetchData<PageResponse<JobListItemResponse>>(`/base/jobs?${params.toString()}`);
    return {
      content: response.data || [],
      totalPages: response.last_page || 1,
      totalElements: response.total || 0,
    };
  }

  /**
   * Create a new job post (initializes as INACTIVE)
   */
  static async createJob(data: CreateJobRequest) {
    return fetchData<CreateJobResponse>('/base/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Publish a job (change status from INACTIVE to ACTIVE)
   */
  static async publishJob(id: string) {
    return fetchData<JobResponse>(`/base/jobs/${id}/publish`, {
      method: 'POST',
    });
  }

  /**
   * Get job details by ID
   */
  static async getJobById(id: string) {
    // Uses the same JobDto/JobListItemResponse type
    return fetchData<JobResponse>(`/base/jobs/${id}`, {
      method: 'GET',
    });
  }

  /**
   * Update a job
   */
  static async updateJob(id: string, data: UpdateJobRequest) {
    return fetchData<JobResponse>(`/base/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteJob(id: string) {
    return fetchData<void>(`/base/jobs/${id}`, {
      method: 'DELETE',
    });
  }

  static async updateRounds(id: string, rounds: JobRoundRequest[]) {
    return fetchData<void>(`/base/jobs/${id}/rounds`, {
      method: 'PUT',
      body: JSON.stringify({ rounds }),
    });
  }

  static async getStats() {
    return fetchData<JobStatsResponse>('/base/jobs/stats');
  }
}
