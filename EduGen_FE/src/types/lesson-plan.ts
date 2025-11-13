// Lesson Plan types
export interface Grade {
  id: number;
  name: string;
  displayOrder?: number;
}

export interface Lesson {
  id: number;
  gradeId: number;
  curriculumSemesterId?: number;
  semesterNumber?: number;
  semesterName?: string;
  lessonName: string;
  lessonOrder?: number;
  periodsAllocated?: number;
  description?: string;
}

export interface Activity {
  uid?: string;
  title: string;
  description?: string;
  duration?: number;
  type: 'introduction' | 'main_activity' | 'practice' | 'assessment' | 'conclusion';
  order: number;
}

export type AssessmentTypeValue =
  | ''
  | 'ORAL'
  | 'FIFTEEN_MINUTE'
  | 'PERIOD'
  | 'MIDTERM'
  | 'FINAL'
  | 'FORMATIVE'
  | 'SUMMATIVE';

export interface Assessment {
  type?: AssessmentTypeValue;
  questions: string[];
  criteria: string[];
  points?: number | null;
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

export interface LessonPlanForm {
  gradeId: number | '';
  curriculumId?: number | '';
  curriculumSemesterId?: number | '';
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
