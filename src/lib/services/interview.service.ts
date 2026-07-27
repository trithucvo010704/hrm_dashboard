import { fetchData } from '../api';
import type {
  BusinessMember,
  CreateAvailabilityExceptionRequest,
  CreateInterviewRequest,
  InterviewerAvailability,
  InterviewCalendarItem,
  InterviewInvitation,
  GoogleCalendarConnectionStatus,
} from '../types/interview-calendar';

export class InterviewService {
  static getMembers() {
    return fetchData<BusinessMember[]>('/base/business-members');
  }

  static getRange(from: string, to: string) {
    const query = new URLSearchParams({ from, to });
    return fetchData<InterviewCalendarItem[]>(`/base/interviews?${query}`);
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

  static getAvailability(memberId: string, from: string, to: string) {
    const query = new URLSearchParams({ from, to });
    return fetchData<InterviewerAvailability>(
      `/base/interviewers/${encodeURIComponent(memberId)}/availability?${query.toString()}`,
    );
  }

  static addAvailabilityException(memberId: string, request: CreateAvailabilityExceptionRequest) {
    return fetchData<InterviewerAvailability>(
      `/base/interviewers/${encodeURIComponent(memberId)}/availability/exceptions`,
      { method: 'POST', body: JSON.stringify(request) },
    );
  }

  static deleteAvailabilityException(memberId: string, exceptionId: string) {
    return fetchData<void>(
      `/base/interviewers/${encodeURIComponent(memberId)}/availability/exceptions/${encodeURIComponent(exceptionId)}`,
      { method: 'DELETE' },
    );
  }

  static async getGoogleCalendarAuthorizeUrl() {
    const result = await fetchData<{ url: string }>('/base/integrations/google-calendar/authorize-url', { method: 'POST' });
    return result.url;
  }
}
