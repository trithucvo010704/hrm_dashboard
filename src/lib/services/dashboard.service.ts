import { fetchData } from '../api';
import { DashboardStatsResponse, MonthlyApplicationCount, TopJobResponse } from '../types/dashboard';

export class DashboardService {
  static getStats(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.set('month', String(month));
    if (year) params.set('year', String(year));
    const query = params.toString();
    return fetchData<DashboardStatsResponse>(`/base/dashboard/stats${query ? `?${query}` : ''}`);
  }

  static getApplicationsByMonth(months = 6, month?: number, year?: number) {
    const params = new URLSearchParams({ months: String(months) });
    if (month) params.set('month', String(month));
    if (year) params.set('year', String(year));
    return fetchData<MonthlyApplicationCount[]>(`/base/dashboard/applications-by-month?${params.toString()}`);
  }

  static getTopJobs(limit = 5, month?: number, year?: number) {
    const params = new URLSearchParams({ limit: String(limit) });
    if (month) params.set('month', String(month));
    if (year) params.set('year', String(year));
    return fetchData<TopJobResponse[]>(`/base/dashboard/top-jobs?${params.toString()}`);
  }
}
