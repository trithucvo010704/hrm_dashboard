export type WorkerVerificationDecision =
  | 'POST_CONFIRMED'
  | 'POST_NOT_FOUND'
  | 'POST_PENDING_APPROVAL'
  | 'REPLY_CONFIRMED'
  | 'REPLY_NOT_FOUND';

export interface WorkerVerificationSummary {
  id: string;
  workerJobId: string;
  type: string;
  source: string;
  status: string;
  targetName?: string | null;
  targetUrl?: string | null;
  postedUrl?: string | null;
  updatedAt: string;
}

export interface WorkerVerificationDetail {
  summary: WorkerVerificationSummary;
  content?: string | null;
  errorMessage?: string | null;
}

export interface ResolveWorkerVerificationRequest {
  decision: WorkerVerificationDecision;
  postedUrl?: string;
  note?: string;
}

export interface ResolveWorkerVerificationResponse {
  id: string;
  decision: WorkerVerificationDecision;
  status: string;
  resolvedAt: string;
  resolutionNote?: string | null;
}
