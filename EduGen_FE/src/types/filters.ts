import type { LessonPlan } from './lesson-plan';
import type { Question } from './question';

// Filter and Search types
export interface LessonPlanFilters {
  gradeId?: number | '';
  status?: LessonPlan['status'] | '';
}

export interface QuestionFilters {
  type?: Question['questionType'];
  difficulty?: number | string;
  lessonId?: number | string;
  subject?: string;
  grade?: string;
  tags?: string[];
  createdBy?: string;
}

