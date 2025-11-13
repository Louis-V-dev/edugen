// Dashboard types
export interface DashboardSummaryResponse {
  totalLessonPlans: number;
  totalQuestions: number;
  activeUsers: number;
  completionRate: number;
}

export interface DashboardStats {
  totalLessonPlans: number;
  totalQuestions: number;
  activeUsers: number;
  completionRate: number;
}

// Chart types
export type ChartFilterType = 'DATE' | 'WEEK' | 'MONTH' | 'YEAR';

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface TimeSeriesChartResponse {
  filterType: ChartFilterType;
  data: ChartDataPoint[];
  total: number;
}
