import { fetchAgentData } from '../api';
import { ScheduleRequest, ScheduleResult } from '../types/agent';

export class InterviewService {
  static schedule(request: ScheduleRequest) {
    return fetchAgentData<ScheduleResult>('/api/agent/interview/schedule', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
}
