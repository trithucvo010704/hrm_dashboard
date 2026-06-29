import { fetchAgentData } from '../api';
import {
  AgentBrainSummary,
  AgentEnvSummary,
  AgentResponseLogSummary,
  AgentSkillSummary,
  AssistantAgentSummary,
} from '../types/agent';

export class AgentCoreService {
  static getEnvs() {
    return fetchAgentData<AgentEnvSummary[]>('/api/agent/core/envs');
  }

  static updateApiKey(code: string, apiKey: string) {
    return fetchAgentData<AgentEnvSummary>(`/api/agent/core/envs/${encodeURIComponent(code)}/api-key`, {
      method: 'PUT',
      body: JSON.stringify({ apiKey }),
    });
  }

  static getBrains() {
    return fetchAgentData<AgentBrainSummary[]>('/api/agent/core/brains');
  }

  static getAssistantAgents() {
    return fetchAgentData<AssistantAgentSummary[]>('/api/agent/core/assistant-agents');
  }

  static getSkills(assistantAgentCode?: string) {
    const query = assistantAgentCode ? `?assistantAgentCode=${encodeURIComponent(assistantAgentCode)}` : '';
    return fetchAgentData<AgentSkillSummary[]>(`/api/agent/core/skills${query}`);
  }

  static getResponseLogs(limit = 20, brainId?: string) {
    const query = new URLSearchParams({ limit: String(limit) });
    if (brainId) query.set('brainId', brainId);
    return fetchAgentData<AgentResponseLogSummary[]>(`/api/agent/core/response-logs?${query.toString()}`);
  }
}
