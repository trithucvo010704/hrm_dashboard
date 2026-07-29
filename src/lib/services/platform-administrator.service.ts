import { fetchData } from '@/lib/api';
import type {
  CreatePlatformAdministratorRequest,
  PlatformAdministrator,
} from '@/lib/types/platform-administrator';

const ROOT = '/api/admin/platform-administrators';

export const PlatformAdministratorService = {
  list() {
    return fetchData<PlatformAdministrator[]>(ROOT);
  },

  create(request: CreatePlatformAdministratorRequest) {
    return fetchData<PlatformAdministrator>(ROOT, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  activate(id: string) {
    return fetchData<PlatformAdministrator>(`${ROOT}/${encodeURIComponent(id)}/activate`, {
      method: 'POST',
    });
  },

  revoke(id: string) {
    return fetchData<PlatformAdministrator>(`${ROOT}/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
    });
  },
};
