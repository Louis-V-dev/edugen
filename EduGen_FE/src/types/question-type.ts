// Question Type types matching backend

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

