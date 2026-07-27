import { fetchData } from '../api';
import {
  ResolveWorkerVerificationRequest,
  ResolveWorkerVerificationResponse,
  WorkerVerificationDetail,
  WorkerVerificationSummary,
} from '../types/worker-verification';

const BASE_PATH = '/api/worker-verifications';

export class WorkerVerificationService {
  static list() {
    return fetchData<WorkerVerificationSummary[]>(BASE_PATH);
  }

  static getById(id: string) {
    return fetchData<WorkerVerificationDetail>(`${BASE_PATH}/${encodeURIComponent(id)}`);
  }

  static resolve(id: string, request: ResolveWorkerVerificationRequest) {
    return fetchData<ResolveWorkerVerificationResponse>(
      `${BASE_PATH}/${encodeURIComponent(id)}/resolve`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );
  }
}
