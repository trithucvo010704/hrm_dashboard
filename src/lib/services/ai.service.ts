import { fetchAgentData } from '../api';
import { JdGenerateRequest, JdGenerateResponse } from '../types/agent';

export class AiService {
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
