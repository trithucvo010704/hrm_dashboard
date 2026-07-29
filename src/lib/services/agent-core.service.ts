import { fetchAgentData } from '../api';
import {
  AgentBrainSummary,
  AgentBrainRequest,
  AgentEnvSummary,
  AgentEnvRequest,
  AgentModelRequest,
  AgentModelSummary,
  AgentOverviewSummary,
  AgentResponseLogSummary,
  AgentRuntimeChatRequest,
  AgentRuntimeResult,
  AgentRuntimeSkillChatRequest,
  AgentSkillSummary,
  AgentSkillRequest,
  AgentToolServerRequest,
  AgentToolServerSummary,
  AssistantAgentRequest,
  AssistantAgentSummary,
} from '../types/agent';

export class AgentCoreService {
  static getOverview() {
    return fetchAgentData<AgentOverviewSummary>('/api/agent/core/overview');
  }
  static getEnvs() {
    return fetchAgentData<AgentEnvSummary[]>('/api/agent/core/envs');
  }

  static updateApiKey(code: string, apiKey: string) {
    return fetchAgentData<AgentEnvSummary>(`/api/agent/core/envs/${encodeURIComponent(code)}/api-key`, {
      method: 'PUT',
      body: JSON.stringify({ apiKey }),
    });
  }

  static createEnv(request: AgentEnvRequest) {
    return this.mutate<AgentEnvSummary>('/api/agent/core/envs', 'POST', request);
  }

  static updateEnv(code: string, request: AgentEnvRequest) {
    return this.mutate<AgentEnvSummary>(`/api/agent/core/envs/${encodeURIComponent(code)}`, 'PATCH', request);
  }

  static getModels() {
    return fetchAgentData<AgentModelSummary[]>('/api/agent/core/models');
  }

  static createModel(request: AgentModelRequest) {
    return this.mutate<AgentModelSummary>('/api/agent/core/models', 'POST', request);
  }

  static updateModel(code: string, request: AgentModelRequest) {
    return this.mutate<AgentModelSummary>(`/api/agent/core/models/${encodeURIComponent(code)}`, 'PATCH', request);
  }

  static getBrains() {
    return fetchAgentData<AgentBrainSummary[]>('/api/agent/core/brains');
  }

  static createBrain(request: AgentBrainRequest) {
    return this.mutate<AgentBrainSummary>('/api/agent/core/brains', 'POST', request);
  }

  static updateBrain(code: string, request: AgentBrainRequest) {
    return this.mutate<AgentBrainSummary>(`/api/agent/core/brains/${encodeURIComponent(code)}`, 'PATCH', request);
  }

  static getAssistantAgents() {
    return fetchAgentData<AssistantAgentSummary[]>('/api/agent/core/assistant-agents');
  }

  static createAssistantAgent(request: AssistantAgentRequest) {
    return this.mutate<AssistantAgentSummary>('/api/agent/core/assistant-agents', 'POST', request);
  }

  static updateAssistantAgent(code: string, request: AssistantAgentRequest) {
    return this.mutate<AssistantAgentSummary>(`/api/agent/core/assistant-agents/${encodeURIComponent(code)}`, 'PATCH', request);
  }

  static getSkills(assistantAgentCode?: string) {
    const query = assistantAgentCode ? `?assistantAgentCode=${encodeURIComponent(assistantAgentCode)}` : '';
    return fetchAgentData<AgentSkillSummary[]>(`/api/agent/core/skills${query}`);
  }

  static createSkill(request: AgentSkillRequest) {
    return this.mutate<AgentSkillSummary>('/api/agent/core/skills', 'POST', request);
  }

  static updateSkill(code: string, request: AgentSkillRequest) {
    return this.mutate<AgentSkillSummary>(`/api/agent/core/skills/${encodeURIComponent(code)}`, 'PATCH', request);
  }

  static getToolServers() {
    return fetchAgentData<AgentToolServerSummary[]>('/api/agent/core/tool-servers');
  }

  static createToolServer(request: AgentToolServerRequest) {
    return this.mutate<AgentToolServerSummary>('/api/agent/core/tool-servers', 'POST', request);
  }

  static updateToolServer(code: string, request: AgentToolServerRequest) {
    return this.mutate<AgentToolServerSummary>(`/api/agent/core/tool-servers/${encodeURIComponent(code)}`, 'PATCH', request);
  }

  static getResponseLogs(limit = 20, brainId?: string) {
    const query = new URLSearchParams({ limit: String(limit) });
    if (brainId) query.set('brainId', brainId);
    return fetchAgentData<AgentResponseLogSummary[]>(`/api/agent/core/response-logs?${query.toString()}`);
  }

  static runBrain(request: AgentRuntimeChatRequest) {
    return fetchAgentData<AgentRuntimeResult>('/api/agent/core/runtime/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static runSkill(request: AgentRuntimeSkillChatRequest) {
    return fetchAgentData<AgentRuntimeResult>('/api/agent/core/runtime/skill-chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  private static mutate<T>(path: string, method: 'POST' | 'PATCH', request: object) {
    return fetchAgentData<T>(path, { method, body: JSON.stringify(request) });
  }
}
