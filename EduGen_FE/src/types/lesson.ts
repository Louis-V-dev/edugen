// Lesson types matching backend

/**
 * LessonResponse - matches BE LessonResponse
 * GET /api/lessons, GET /api/lessons/{id}
 */
export interface LessonResponse {
  id: number;
  gradeId: number;
  gradeName: string;
  curriculumSemesterId: number;
  semesterNumber: number;
  semesterName: string;
  topicId: number | null;
  topicName: string | null;
  lessonName: string;
  lessonOrder: number | null;
  periodsAllocated: number | null;
}

/**
 * LessonRequest - matches BE LessonRequest
 * POST /api/lessons, PUT /api/lessons/{id}
 */
export interface LessonRequest {
  gradeId: number;
  curriculumSemesterId: number;
  topicId?: number | null;
  lessonName: string;
  lessonOrder?: number | null;
  periodsAllocated?: number | null;
}

