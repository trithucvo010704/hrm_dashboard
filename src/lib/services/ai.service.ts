import { fetchAgentData } from '../api';
import {
  JdBriefAnalysisResponse,
  JdGenerateRequest,
  JdGenerateResponse,
} from '../types/agent';

export class AiService {
  static async analyzeJobBrief(brief: string): Promise<JdBriefAnalysisResponse> {
    return fetchAgentData<JdBriefAnalysisResponse>('/api/agent/jd/analyze-brief', {
      method: 'POST',
      body: JSON.stringify({ brief }),
    });
  }

  /**
   * Sinh Job Description tự động bằng AI (Agent JdWriter)
   */
  static async generateJd(data: JdGenerateRequest): Promise<JdGenerateResponse> {
    return fetchAgentData<JdGenerateResponse>('/api/agent/jd/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}
