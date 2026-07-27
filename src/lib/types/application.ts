export enum ApplicationStatusEnum {
  NEW = 'NEW',
  IN_PROCESS = 'IN_PROCESS',
  PASS = 'PASS',
  FAIL = 'FAIL',
}

export enum RoundResult {
  PASS = 'PASS',
  FAIL = 'FAIL',
}
export type CandidateResponse = 'PENDING' | 'CONFIRMED' | 'DECLINED' | string;

export interface CandidateDto {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
}

export interface ApplicationListItemResponse {
  id: string;
  jobId?: string | null;
  jobTitle?: string | null;
  candidateEmail: string;
  candidateFullName: string;
  status: ApplicationStatusEnum;
  currentRoundIndex: number;
  totalRounds: number;
  submittedAt: string;
  candidateAvatar?: string;
  candidatePhone?: string | null;
}

export interface RoundStatusResponse {
  id: string;
  roundId: string;
  roundIndex: number;
  roundName: string;
  result: RoundResult;
  note?: string | null;
  actionByName?: string | null;
  confirmedAt?: string | null;
  candidateResponse?: CandidateResponse | null;
  candidateResponseAt?: string | null;
}

export interface ApplicationResponse {
  id: string;
  jobId: string;
  jobTitle: string;
  candidate: CandidateDto;
  status: ApplicationStatusEnum;
  currentRoundIndex: number;
  totalRounds: number;
  cvFileKey?: string | null;
  submittedAt: string;
  createdAt: string;
  roundHistory: RoundStatusResponse[];
}

/**
 * Metadata for the authenticated Backend CV proxy.
 *
 * `url` is kept because it is the current wire field. It is not a presigned or
 * public URL: callers must fetch it with the current Authorization header.
 */
export interface ApplicationCvAccessResponse {
  available: boolean;
  url?: string | null;
  message: string;
}

export interface EvaluateRoundRequest {
  result: RoundResult;
  note?: string;
}

export interface EvaluateRoundResponse {
  applicationId: string;
  evaluatedRoundIndex: number;
  evaluatedRoundName: string;
  result: RoundResult;
  nextRoundIndex: number | null;
  nextRoundName: string | null;
  isCompleted: boolean;
  finalStatus: ApplicationStatusEnum;
}

export interface ApplyRequest {
  email: string;
  fullName: string;
  phone?: string;
  cvFile?: File | null;
}

export interface ApplyResponse {
  applicationId: string;
  candidateId: string;
  jobTitle: string;
}
