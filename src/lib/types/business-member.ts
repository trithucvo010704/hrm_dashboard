export type TenantRole = 'ADMIN' | 'USER';
export type BusinessMemberStatus = 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'REMOVED';

export interface BusinessMember {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  jobTitle?: string | null;
  phone?: string | null;
  status: BusinessMemberStatus;
  roles: TenantRole[];
  joinedAt?: string | null;
}

export interface CreateBusinessMemberRequest {
  email: string;
  fullName: string;
  jobTitle?: string;
  phone?: string;
  roles: TenantRole[];
}

export interface UpdateBusinessMemberRequest {
  fullName?: string;
  jobTitle?: string;
  phone?: string;
  status?: BusinessMemberStatus;
  roles?: TenantRole[];
}

export interface AdminBusinessOption {
  id: string;
  companyName: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  memberCount: number;
}
