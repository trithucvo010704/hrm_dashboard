import { fetchData } from '@/lib/api';
import type {
  BusinessMember,
  AdminBusinessOption,
  CreateBusinessMemberRequest,
  UpdateBusinessMemberRequest,
} from '@/lib/types/business-member';

export class BusinessMemberService {
  static list(businessId?: string) {
    const path = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members`
      : '/base/business-members';
    return fetchData<BusinessMember[]>(path);
  }

  static listBusinesses() {
    return fetchData<AdminBusinessOption[]>('/api/admin/businesses');
  }

  static create(request: CreateBusinessMemberRequest, businessId?: string) {
    const path = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members`
      : '/base/business-members';
    return fetchData<BusinessMember>(path, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static update(id: string, request: UpdateBusinessMemberRequest, businessId?: string) {
    const path = businessId
      ? `/api/admin/businesses/${encodeURIComponent(businessId)}/members/${encodeURIComponent(id)}`
      : `/base/business-members/${encodeURIComponent(id)}`;
    return fetchData<BusinessMember>(path, {
      method: 'PATCH',
      body: JSON.stringify(request),
    });
  }
}
