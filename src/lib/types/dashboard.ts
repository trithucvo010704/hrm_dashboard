export interface DashboardStatsResponse {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  pendingApplications: number;
  passedApplications: number;
  failedApplications: number;
  totalCandidates: number;
  totalEmailsSent: number;
  unreadNotifications: number;
}

export interface MonthlyApplicationCount {
  year: number;
  month: number;
  day?: number | null;
  count: number;
}

export interface TopJobResponse {
  jobId: string;
  title: string;
  applicationCount: number;
  status: string;
}
