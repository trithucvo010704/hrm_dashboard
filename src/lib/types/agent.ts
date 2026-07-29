export interface AgentEnvSummary {
  id: string;
  code: string;
  name: string;
  provider: string;
  productionMode: boolean;
  projectId?: string | null;
  location?: string | null;
  active: boolean;
  apiKeyConfigured: boolean;
  serviceAccountConfigured: boolean;
}

export interface AgentModelSummary {
  id: string;
  code: string;
  name: string;
  provider: string;
  modelName: string;
  supportsTools: boolean;
  supportsVision: boolean;
  maxTokens?: number | null;
  active: boolean;
}

export interface AgentToolServerSummary {
  id: string;
  code: string;
  name: string;
  url: string;
  endpoint: string;
  authHeaderName?: string | null;
  authConfigured: boolean;
  active: boolean;
}

export interface AgentOverviewSummary {
  providers: number;
  models: number;
  activeBrains: number;
  activeAgents: number;
  activeSkills: number;
  activeToolServers: number;
  responseLogs: number;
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
  envApiKeyConfigured: boolean;
  systemInstruction: string;
  promptTemplate?: string | null;
  temperature?: number | null;
  maxTokens?: number | null;
  thinkingLevel?: string | null;
  googleSearch: boolean;
  includeThoughts: boolean;
  toolServerCodes: string[];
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
  inputSchemaJson?: string | null;
  outputSchemaJson?: string | null;
  maxAiAttempts?: number | null;
  active: boolean;
}

export interface AgentEnvRequest {
  code?: string; name?: string; provider?: string; productionMode?: boolean;
  projectId?: string; location?: string; apiKey?: string; serviceAccountJson?: string; active?: boolean;
}
export interface AgentModelRequest {
  code?: string; name?: string; provider?: string; modelName?: string;
  supportsTools?: boolean; supportsVision?: boolean; maxTokens?: number; active?: boolean;
}
export interface AgentBrainRequest {
  code?: string; name?: string; description?: string; modelCode?: string; envCode?: string;
  systemInstruction?: string; promptTemplate?: string; temperature?: number; maxTokens?: number;
  thinkingLevel?: string; googleSearch?: boolean; includeThoughts?: boolean; toolServerCodes?: string[]; active?: boolean;
}
export interface AssistantAgentRequest {
  code?: string; name?: string; description?: string; category?: string; active?: boolean;
}
export interface AgentSkillRequest {
  code?: string; assistantAgentCode?: string; name?: string; description?: string; brainCode?: string;
  inputSchemaJson?: string; outputSchemaJson?: string; sortOrder?: number; maxAiAttempts?: number; active?: boolean;
}
export interface AgentToolServerRequest {
  code?: string; name?: string; url?: string; endpoint?: string;
  authHeaderName?: string; authToken?: string; active?: boolean;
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

export interface AgentRuntimeChatRequest {
  brainCode: string;
  conversationId?: string;
  message: string;
  variables: Record<string, unknown>;
}

export interface AgentRuntimeSkillChatRequest {
  assistantAgentCode: string;
  skillCode: string;
  conversationId?: string;
  message: string;
  variables: Record<string, unknown>;
}

export interface AgentRuntimeResult {
  success: boolean;
  brainId: string;
  conversationId: string;
  outputText: string;
  processingTimeMs: number;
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
