export type InterviewStatus = 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
export type CandidateResponseStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CHANGE_REQUESTED';

export interface BusinessMemberOption {
  id: string;
  email: string;
  fullName: string;
  jobTitle?: string | null;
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

export type AvailabilityExceptionType = 'AVAILABLE' | 'UNAVAILABLE';

export interface AvailabilityWeeklySlot {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface AvailabilityException {
  id: string;
  startsAt: string;
  endsAt: string;
  type: AvailabilityExceptionType;
  reason?: string | null;
}

export interface InterviewerAvailability {
  memberId: string;
  timezone: string;
  weeklySlots: AvailabilityWeeklySlot[];
  exceptions: AvailabilityException[];
}

export interface CreateAvailabilityExceptionRequest {
  startsAt: string;
  endsAt: string;
  type: AvailabilityExceptionType;
  reason?: string;
}

export interface ReplaceWeeklyAvailabilityRequest {
  timezone: string;
  slots: Array<{ dayOfWeek: number; startTime: string; endTime: string }>;
}

export interface UpdateInterviewRequest {
  scheduledAt?: string;
  durationMinutes?: number;
  timezone?: string;
  location?: string;
  meetingLink?: string;
  notes?: string;
  participantIds?: string[];
}
