export type WorkerVerificationJobType = 'FACEBOOK_POST' | 'FACEBOOK_COMMENT_REPLY';

export type WorkerVerificationStatus = 'PENDING' | 'RESOLVED';

export type WorkerVerificationDecision =
  | 'POST_CONFIRMED'
  | 'POST_NOT_FOUND'
  | 'POST_PENDING_APPROVAL'
  | 'REPLY_CONFIRMED'
  | 'REPLY_NOT_FOUND';

export interface WorkerVerificationSummary {
  id: string;
  workerJobId: string;
  jobType: WorkerVerificationJobType;
  workerJobStatus: string;
  status: WorkerVerificationStatus;
  campaignId?: string | null;
  campaignName?: string | null;
  targetName?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
  decision?: WorkerVerificationDecision | null;
}

export interface WorkerVerificationDetail extends WorkerVerificationSummary {
  slotId?: string | null;
  targetUrl?: string | null;
  externalUrl?: string | null;
  content?: string | null;
  lastError?: string | null;
  resolutionNote?: string | null;
}

export interface ResolveWorkerVerificationRequest {
  decision: WorkerVerificationDecision;
  note?: string;
}
