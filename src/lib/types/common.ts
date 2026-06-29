export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T | null;
  payload?: T | null;
}

export interface PageResponse<T> {
  current_page: number;
  data: T[];
  last_page: number;
  total: number;
}

export interface AgentResponse<T> {
  success: boolean;
  agentName: string;
  message: string;
  data: T;
  processingTimeMs: number;
}
