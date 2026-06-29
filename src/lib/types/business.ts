export interface BusinessResponse {
  id: string;
  companyName: string;
  email: string;
  avatarUrl?: string | null;
  phone?: string | null;
  address?: string | null;
  website?: string | null;
  status: string;
}

export interface UpdateBusinessRequest {
  companyName?: string;
  avatarUrl?: string | null;
  phone?: string;
  address?: string;
  website?: string;
}
