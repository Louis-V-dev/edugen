// Topic types matching backend

/**
 * TopicResponse - matches BE TopicResponse
 * GET /api/topic, GET /api/topic/{id}, POST /api/topic, PUT /api/topic/{id}
 */
export interface TopicResponse {
  id: number;
  gradeId: number;
  gradeName: string;
  curriculumSemesterId: number;
  semesterNumber: number;
  semesterName: string;
  topicName: string;
  topicOrder: number | null;
  description: string | null;
  totalLessons: number;
}

/**
 * TopicRequest - matches BE TopicRequest
 * POST /api/topic, PUT /api/topic/{id}
 */
export interface TopicRequest {
  gradeId: number;
  curriculumSemesterId: number;
  topicName: string;
  topicOrder?: number | null;
  description?: string | null;
}

