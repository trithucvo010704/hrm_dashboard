export type PlatformAdministratorStatus = 'ACTIVE' | 'INACTIVE';

export interface PlatformAdministrator {
  id: string;
  email: string;
  status: PlatformAdministratorStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlatformAdministratorRequest {
  email: string;
}
