export type JobPostStatus = 'ACTIVE' | 'INACTIVE' | 'CLOSED' | 'EXPIRED';

export interface JobRoundRequest {
  roundIndex: number;
  roundName: string;
  passFormId?: string | null;
  failFormId?: string | null;
}

export interface JobRoundResponse extends JobRoundRequest {
  id: string;
  isConfirmed: boolean;
}

export interface CategoryResponse {
  id: string;
  name: string;
  description?: string | null;
  iconName?: string | null;
  active: boolean;
  scope: 'SYSTEM' | 'COMPANY';
  editable: boolean;
  createdAt?: string | null;
}

export interface SaveCategoryRequest {
  name: string;
  description?: string;
  iconName?: string;
}

export interface CreateJobRequest {
  title: string;
  description: string;
  location?: string;
  salaryFrom?: number | null;
  salaryTo?: number | null;
  workTime?: string;
  yoe?: number | null;
  vacancyCount: number;
  unit?: string;
  roundCount: number;
  categoryId: string;
  deadline?: string | null;
  applyConfirmFormId?: string | null;
  rounds?: JobRoundRequest[];
}

export interface CreateJobResponse {
  id: string;
  roundCount: number;
}

export type UpdateJobRequest = Partial<Omit<CreateJobRequest, 'roundCount'>> & {
  rounds?: JobRoundRequest[];
};

export interface JobResponse {
  id: string;
  title: string;
  description: string;
  location: string | null;
  salaryFrom: number | null;
  salaryTo: number | null;
  workTime: string | null;
  yoe: number | null;
  vacancyCount: number;
  unit: string | null;
  roundCount: number;
  roundCountLocked: boolean;
  status: JobPostStatus;
  publishedAt: string | null;
  deadline: string | null;
  applyUrl: string | null;
  categoryId: string | null;
  categoryName: string | null;
  applyConfirmFormId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  rounds: JobRoundResponse[];
}

export interface JobListItemResponse {
  id: string;
  title: string;
  location: string | null;
  salaryFrom: number | null;
  salaryTo: number | null;
  workTime: string | null;
  yoe: number | null;
  vacancyCount: number;
  unit: string | null;
  roundCount: number;
  status: JobPostStatus;
  publishedAt: string | null;
  deadline: string | null;
  applyUrl: string | null;
  categoryId: string | null;
  categoryName: string | null;
  applicationCount?: number | null;
  createdAt: string | null;
}

export interface JobStatsResponse {
  totalJobs: number;
  activeJobs: number;
  totalNewApplications: number;
  avgRecruitmentDays: number;
}
