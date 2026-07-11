export type SocialSource = 'FACEBOOK_COMMENT' | 'FACEBOOK_INBOX' | 'WEB_QA' | string;

export interface SocialInteraction {
  id: string;
  source: SocialSource;
  sourceId?: string;
  userName?: string;
  guestName?: string;
  content: string;
  aiResponse?: string;
  aiReply?: string;
  intentSummary?: string;
  isHandled?: boolean;
  jobPostId?: string;
  jobTitle?: string;
  createdAt: string;
  updatedAt?: string;
}

export type InteractionMessageActor = 'CANDIDATE' | 'AI' | 'HR';
export type InteractionDeliveryStatus = 'INTERNAL_ONLY' | 'PENDING' | 'SENT' | 'FAILED';

export interface InteractionMessage {
  id: string;
  actorType: InteractionMessageActor;
  content: string;
  deliveryStatus: InteractionDeliveryStatus;
  createdAt: string;
  sentAt?: string | null;
}

export interface PostRequest {
  jobId: string;
  jdContent?: string;
  jdTitle?: string;
  location?: string;
  salary?: string;
  applyUrl?: string;
  targetUrls: string[];
  draftOnly: boolean;
}

export interface PostResult {
  generatedContent?: string;
  status: string;
  postedUrls?: string[];
  screenshot?: string;
  errorMessage?: string;
  processingTimeMs?: number;
}
