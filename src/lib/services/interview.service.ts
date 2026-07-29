import { fetchData } from '../api';
import type {
  BusinessMemberOption,
  CreateAvailabilityExceptionRequest,
  CreateInterviewRequest,
  InterviewerAvailability,
  InterviewCalendarItem,
  InterviewInvitation,
  GoogleCalendarConnectionStatus,
  ReplaceWeeklyAvailabilityRequest,
  UpdateInterviewRequest,
} from '../types/interview-calendar';

export class InterviewService {
  static getMemberOptions() {
    return fetchData<BusinessMemberOption[]>('/base/business-members/options');
  }

  static getRange(from: string, to: string, businessId?: string) {
    const query = new URLSearchParams({ from, to });
    const root = businessId ? `/api/admin/businesses/${encodeURIComponent(businessId)}/interviews` : '/base/interviews';
    return fetchData<InterviewCalendarItem[]>(`${root}?${query}`);
  }

  static create(request: CreateInterviewRequest) {
    return fetchData<InterviewCalendarItem>('/base/interviews', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static invite(interviewId: string) {
    return fetchData<InterviewInvitation>(`/base/interviews/${interviewId}/invite`, { method: 'POST' });
  }

  static getGoogleCalendarStatus() {
    return fetchData<GoogleCalendarConnectionStatus>('/base/integrations/google-calendar/status');
  }

  static getAvailability(memberId: string, from: string, to: string, businessId?: string) {
    const query = new URLSearchParams({ from, to });
    const root = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members/${encodeURIComponent(memberId)}/availability`
      : `/base/interviewers/${encodeURIComponent(memberId)}/availability`;
    return fetchData<InterviewerAvailability>(
      `${root}?${query.toString()}`,
    );
  }

  static replaceWeeklyAvailability(memberId: string, request: ReplaceWeeklyAvailabilityRequest, businessId?: string) {
    const root = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members/${encodeURIComponent(memberId)}/availability`
      : `/base/interviewers/${encodeURIComponent(memberId)}/availability`;
    return fetchData<InterviewerAvailability>(root, { method: 'PUT', body: JSON.stringify(request) });
  }

  static addAvailabilityException(memberId: string, request: CreateAvailabilityExceptionRequest, businessId?: string) {
    const root = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members/${encodeURIComponent(memberId)}/availability`
      : `/base/interviewers/${encodeURIComponent(memberId)}/availability`;
    return fetchData<InterviewerAvailability>(
      `${root}/exceptions`,
      { method: 'POST', body: JSON.stringify(request) },
    );
  }

  static deleteAvailabilityException(memberId: string, exceptionId: string, businessId?: string) {
    const root = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members/${encodeURIComponent(memberId)}/availability`
      : `/base/interviewers/${encodeURIComponent(memberId)}/availability`;
    return fetchData<void>(
      `${root}/exceptions/${encodeURIComponent(exceptionId)}`,
      { method: 'DELETE' },
    );
  }

  static update(interviewId: string, request: UpdateInterviewRequest, businessId?: string) {
    const root = businessId ? `/api/admin/businesses/${encodeURIComponent(businessId)}/interviews` : '/base/interviews';
    return fetchData<InterviewCalendarItem>(`${root}/${encodeURIComponent(interviewId)}`, {
      method: 'PATCH', body: JSON.stringify(request),
    });
  }

  static changeStatus(interviewId: string, action: 'cancel' | 'complete', businessId?: string) {
    const root = businessId ? `/api/admin/businesses/${encodeURIComponent(businessId)}/interviews` : '/base/interviews';
    return fetchData<InterviewCalendarItem>(`${root}/${encodeURIComponent(interviewId)}/${action}`, { method: 'POST' });
  }

  static async getGoogleCalendarAuthorizeUrl() {
    const result = await fetchData<{ url: string }>('/base/integrations/google-calendar/authorize-url', { method: 'POST' });
    return result.url;
  }
}
