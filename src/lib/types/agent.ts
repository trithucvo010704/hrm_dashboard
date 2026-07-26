export interface AgentEnvSummary {
  id: string;
  code: string;
  name: string;
  provider: string;
  productionMode: boolean;
  active: boolean;
  apiKeyConfigured: boolean;
}

export interface AgentBrainSummary {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  provider: string;
  modelCode: string;
  modelName: string;
  envCode: string;
  apiKeyConfigured: boolean;
  temperature?: number | null;
  maxTokens?: number | null;
  active: boolean;
}

export interface AssistantAgentSummary {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  category?: string | null;
  active: boolean;
  skills: AgentSkillSummary[];
}

export interface AgentSkillSummary {
  id: string;
  assistantAgentCode: string;
  code: string;
  name: string;
  description?: string | null;
  brainCode?: string | null;
  brainName?: string | null;
  provider?: string | null;
  modelName?: string | null;
  sortOrder?: number | null;
  active: boolean;
}

export interface AgentResponseLogSummary {
  id: string;
  brainId?: string | null;
  brainCode?: string | null;
  assistantAgentCode?: string | null;
  skillCode?: string | null;
  conversationId?: string | null;
  success: boolean;
  inputText?: string | null;
  outputText?: string | null;
  finishReason?: string | null;
  toolCallSummary?: string | null;
  errorMessage?: string | null;
  processingTimeMs?: number | null;
  createdAt: string;
}

export interface JdGenerateRequest {
  businessId?: string;
  jobId?: string;
  existingDescription?: string;
  rawRequest?: string;
  keyword: string;
  level: string;
  yearsOfExperience?: number | null;
  vacancyCount?: number;
  jobType: string;
  categoryId?: string;
  industry?: string;
  additionalRequirements?: string;
  salaryRange?: string;
  location?: string;
  language?: string;
}

export interface JdGenerateResponse {
  title: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  skills: string[];
  suggestedRounds: { roundIndex: number; roundName: string }[];
}

export type JdBriefSalaryType = 'NEGOTIABLE' | 'RANGE' | 'UNSPECIFIED';

export interface JdBriefAnalysisResponse {
  originalBrief: string;
  title: string;
  level?: string | null;
  yearsOfExperience?: number | null;
  vacancyCount: number;
  salaryType: JdBriefSalaryType;
  salaryFrom?: number | null;
  salaryTo?: number | null;
  salaryUnit: string;
  location?: string | null;
  jobType?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  language: 'vi' | 'en';
  additionalRequirements: string[];
  missingFields: string[];
  warnings: string[];
}

export interface ScheduleRequest {
  applicationId: string;
  businessId?: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  proposedDate: string;
  proposedTime: string;
  durationMinutes: number;
  interviewType: string;
  notes?: string;
}

export interface ScheduleResult {
  emailContent: string;
  emailSubject: string;
  emailStatus: string;
  scheduleSummary: string;
  notificationCreated: boolean;
}
