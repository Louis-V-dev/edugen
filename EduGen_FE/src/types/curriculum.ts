export interface CurriculumResponse {
  id: number;
  gradeId: number;
  gradeName?: string;
  name: string;
  curriculumType?: string; // "Cơ bản", "Nâng cao", "Lớp chuyên"
  academicYear?: string; // "2024-2025"
  semester?: number; // 1 hoặc 2
  description?: string;
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CurriculumRequest {
  gradeId: number;
  name: string;
  curriculumType?: string;
  academicYear?: string;
  semester?: number;
  description?: string;
}


