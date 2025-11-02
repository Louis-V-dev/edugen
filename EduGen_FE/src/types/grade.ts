// Grade types matching backend

/**
 * GradeResponse - matches BE GradeResponse
 * GET /api/grades, GET /api/grades/{id}, POST /api/grades, PUT /api/grades/{id}
 */
export interface GradeResponse {
  gradeId: number;
  gradeName: string;
  gradeLevel: number;
  curriculumType: string;
  description?: string | null;
  status: 'active' | 'inactive' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

