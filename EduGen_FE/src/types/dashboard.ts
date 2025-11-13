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

export interface RecentActivity {
  id: string;
  type: 'lesson_plan' | 'question' | 'user' | 'report';
  title: string;
  user: string;
  time: string;
  status: 'completed' | 'pending' | 'error';
}
