// Dashboard types
export interface DashboardSummaryResponse {
  // Existing fields
  totalLessonPlans: number;
  totalQuestions: number;
  activeUsers: number;
  completionRate: number;
  
  // Content Management
  totalGrades: number;
  totalTopics: number;
  totalClassrooms: number;
  totalCurriculums: number;
  totalLevels: number;
  totalMatrices: number;
  totalMatrixDetails: number;
  totalExams: number;
  totalPassages: number;
  totalLessons: number;
  
  // User Management
  totalTeachers: number;
  totalStudents: number;
  
  // Transaction & Activity
  totalWalletTransactions: number;
  totalExamAttempts: number;
  totalStudentAnswers: number;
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

// Student Dashboard types
export interface StudentSubmissionResponse {
  id: number;
  title: string;
  type: 'ASSIGNMENT' | 'QUIZ' | 'EXAM'; // Enum từ backend
  classroomId: number;
  classroomName: string;
  deadline: string; // ISO datetime string
  startTime: string; // ISO datetime string
  status: 'pending' | 'submitted' | 'overdue' | 'in_progress';
  submittedAt?: string; // ISO datetime string
  attemptId?: number;
  score?: number;
  durationMinutes: number;
  totalPoints: number;
  description?: string;
}