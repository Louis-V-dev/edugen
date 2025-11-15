export interface ClassroomResponse {
  id: number;
  name: string;
  teacherName?: string | null;
  gradeId: number | null;
  gradeName: string | null;
  maxStudents: number | null;
  studentsCount: number | null;
}

export interface ClassroomSummaryResponse extends ClassroomResponse {
  teacherId?: number | null;
  teacherName?: string | null;
}

export type ClassroomDetailResponse = ClassroomResponse & {
  teacherId: number;
  teacherUsername: string;
  enrollments: ClassEnrollmentResponse[];
};

export interface ClassEnrollmentResponse {
  id: number;
  studentId: number;
  studentUsername: string;
  studentEmail?: string | null;
  joinedAt: string;
  status: 'ACTIVE' | 'PENDING' | 'REMOVED';
}

export interface ClassroomCreateRequest {
  name: string;
  password: string;
  gradeId: number;
  maxStudents?: number | null;
  teacherId?: number | null;
}

export interface ClassroomUpdateRequest {
  name?: string;
  password?: string;
  gradeId?: number | null;
  maxStudents?: number | null;
}

export interface ClassroomJoinRequest {
  password: string;
}

export interface ClassroomAddStudentRequest {
  email: string;
}

