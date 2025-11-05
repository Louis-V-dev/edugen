// Question Type types matching backend

/**
 * QuestionTypeResponse - matches BE QuestionTypeResponse
 * GET /api/question-types, GET /api/question-types/{id}
 */
export interface QuestionTypeResponse {
  id: number;
  name: string;
  displayName: string;
  description?: string | null;
  displayOrder?: number | null;
  isDeleted: boolean;
  isActive: boolean;
}

/**
 * QuestionTypeDetail - matches BE QuestionTypeController.QuestionTypeDetail
 * GET /api/question-types/details, GET /api/question-types/{name}
 */
export interface QuestionTypeDetail {
  name: string;
  displayName: string;
  description: string;
  requiresOptions: boolean;
}

