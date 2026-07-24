import { fetchData } from '../api';
import type {
  BusinessMember,
  CreateInterviewRequest,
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

  static async getGoogleCalendarAuthorizeUrl() {
    const result = await fetchData<{ url: string }>('/base/integrations/google-calendar/authorize-url', { method: 'POST' });
    return result.url;
  }
}
