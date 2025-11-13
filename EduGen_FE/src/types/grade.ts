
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


export interface GradeRequest {
  gradeName: string;
  gradeLevel: number;
  curriculumType: string;
  description: string;
  status: string;
}

