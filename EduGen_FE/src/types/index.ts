// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'student';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

// Authentication types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Lesson Plan types
export interface Grade {
  id: number;
  name: string;
  displayOrder?: number;
}

export interface Lesson {
  id: number;
  gradeId: number;
  name: string;
  lessonNo?: number;
}

export interface LessonPlan {
  id: string;
  gradeId?: number;
  grade?: string;
  lessonId?: number;
  lesson?: string;
  title: string;
  duration?: number; // in minutes
  students?: number;
  objectives: string[];
  materials: string[];
  activities: Activity[];
  assessment: Assessment | null;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  createdById?: string;
}

export interface Activity {
  uid?: string;
  title: string;
  description?: string;
  duration?: number;
  type: 'introduction' | 'main_activity' | 'practice' | 'assessment' | 'conclusion';
  order: number;
}

export interface Assessment {
  type?: 'formative' | 'summative' | '';
  questions: string[];
  criteria: string[];
  points?: number | null;
}

export interface LessonPlanActivityDto {
  uid?: string | null;
  title: string;
  description?: string | null;
  duration?: number | null;
  type?: string | null;
  order?: number | null;
}

export interface LessonPlanAssessmentDto {
  type?: string | null;
  questions: string[];
  criteria: string[];
  points?: number | null;
}

export interface LessonPlanResponseDto {
  id: string;
  gradeId?: number | null;
  grade?: string | null;
  lessonId?: number | null;
  lesson?: string | null;
  title: string;
  duration?: number | null;
  students?: number | null;
  objectives: string[];
  materials: string[];
  activities: LessonPlanActivityDto[];
  assessment?: LessonPlanAssessmentDto | null;
  status?: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  createdById?: string | null;
}

export interface LessonPlanPayload {
  gradeId: number;
  lessonId?: number | null;
  title: string;
  status: LessonPlan['status'];
  duration?: number | null;
  students?: number | null;
  objectives: string[];
  materials: string[];
  activities: Activity[];
  assessment: Assessment | null;
  createdById?: string;
}

// Question types
export interface Question {
  id: string;
  question: string;
  type: 'multiple_choice' | 'true_false' | 'essay' | 'fill_blank';
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
  grade: string;
  options?: string[]; // for multiple choice
  correctAnswer?: string | string[];
  explanation?: string;
  timeLimit?: number; // in minutes
  points?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LessonPlanForm {
  gradeId: number | '';
  lessonId?: number | '';
  title: string;
  status: LessonPlan['status'];
  duration?: number | null;
  students?: number | null;
  objectives: string[];
  materials: string[];
  activities: Activity[];
  assessment: Assessment | null;
}

export interface QuestionForm {
  question: string;
  type: Question['type'];
  difficulty: Question['difficulty'];
  subject: string;
  grade: string;
  options?: string[];
  correctAnswer?: string | string[];
  explanation?: string;
  timeLimit?: number;
  points?: number;
  tags: string[];
}

// Filter and Search types
export interface LessonPlanFilters {
  gradeId?: number | '';
  status?: LessonPlan['status'] | '';
}

export interface QuestionFilters {
  type?: Question['type'];
  difficulty?: Question['difficulty'];
  subject?: string;
  grade?: string;
  tags?: string[];
  createdBy?: string;
}

export interface SearchParams {
  query?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Dashboard types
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

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}
