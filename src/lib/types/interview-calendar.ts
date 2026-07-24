export type InterviewStatus = 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
export type CandidateResponseStatus = 'PENDING' | 'CONFIRMED' | 'DECLINED' | 'CHANGE_REQUESTED';

export interface BusinessMember {
  id: string;
  email: string;
  fullName: string;
  status: 'ACTIVE' | 'INVITED' | 'INACTIVE';
  roles: Array<'OWNER' | 'ADMIN' | 'RECRUITER' | 'INTERVIEWER'>;
}

export interface InterviewParticipant {
  memberId: string;
  fullName: string;
  email: string;
  role: string;
  required: boolean;
}

export interface InterviewCalendarItem {
  id: string;
  applicationId: string;
  candidateName: string;
  jobId: string;
  jobTitle: string;
  jobRoundId: string;
  roundName: string;
  scheduledAt: string;
  durationMinutes: number;
  timezone: string;
  location?: string | null;
  meetingLink?: string | null;
  notes?: string | null;
  status: InterviewStatus;
  candidateResponseStatus: CandidateResponseStatus;
  participants: InterviewParticipant[];
}

export interface CreateInterviewRequest {
  applicationId: string;
  jobRoundId: string;
  scheduledAt: string;
  durationMinutes: number;
  timezone: string;
  location?: string;
  meetingLink?: string;
  notes?: string;
  participantIds: string[];
}

export interface InterviewInvitation {
  interviewId: string;
  invitationVersion: number;
  emailStatus: string;
  calendarStatus: string;
  expiresAt: string;
  simulated: boolean;
  previewUrl?: string | null;
}

export interface GoogleCalendarConnectionStatus {
  connected: boolean;
  status: 'CONNECTED' | 'ERROR' | 'DISCONNECTED';
  calendarId?: string | null;
  lastError?: string | null;
}
