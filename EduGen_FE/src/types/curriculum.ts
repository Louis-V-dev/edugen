export interface LessonResponse {
  id: number;
  gradeId: number;
  curriculumSemesterId: number;
  semesterNumber?: number;
  semesterName?: string;
  lessonName: string;
  lessonOrder?: number;
  periodsAllocated?: number;
  description?: string;
}

export interface CurriculumSemesterResponse {
  id: number;
  curriculumId: number;
  semesterNumber: number;
  semesterName: string;
  startDate?: string | null;
  endDate?: string | null;
  totalPeriods?: number;
  lessons?: LessonResponse[]; // Array of lessons
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CurriculumSemesterRequest {
  semesterNumber: number;
  semesterName: string;
  startDate?: string | null;
  endDate?: string | null;
  totalPeriods?: number;
}

export interface CurriculumResponse {
  id: number;
  gradeId: number;
  gradeName?: string;
  curriculumName: string;
  curriculumCode?: string;
  academicYear?: string;
  description?: string;
  status?: string; // "DRAFT", "ACTIVE", "ARCHIVED"
  createdById?: string;
  semesters?: CurriculumSemesterResponse[];
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CurriculumRequest {
  gradeId: number;
  curriculumName: string;
  curriculumCode?: string;
  academicYear?: string;
  description?: string;
  status?: string;
  createdById?: string;
  semesters?: CurriculumSemesterRequest[];
}


