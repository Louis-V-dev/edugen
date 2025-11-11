// Matrix types matching backend

/**
 * MatrixResponse - matches BE MatrixResponse
 * GET /api/matrices, GET /api/matrices/{id}, POST /api/matrices, PUT /api/matrices/{id}
 */
export interface MatrixResponse {
  id: number;
  gradeId: number;
  name: string;
  totalQuestions: number;
}

/**
 * MatrixRequest - matches BE MatrixRequest
 * POST /api/matrices, PUT /api/matrices/{id}
 */
export interface MatrixRequest {
  gradeId: number;
  name: string;
  totalQuestions: number;
}

/**
 * MatrixDetailResponse - matches BE MatrixDetailResponse
 * GET /api/matrix-details, GET /api/matrix-details/{id}
 */
export interface MatrixDetailResponse {
  id: number;
  matrixId: number;
  matrixName?: string;
  // Backwards-compatible: some modules still use lessonId; keep it optional
  lessonId?: number | null;
  topicId?: number | null;
  topicName?: string;
  levelId: number;
  levelName?: string;
  questionTypeId?: number | null;
  questionTypeName?: string | null;
  skillId?: number | null;
  skillName?: string | null;
  quantity: number;
}

/**
 * MatrixDetailRequest - matches BE MatrixDetailRequest
 * POST /api/matrix-details, PUT /api/matrix-details/{id}
 */
export interface MatrixDetailRequest {
  matrixId: number;
  // keep both fields optional so existing UI that still uses lessonId compiles;
  // backend expects topicId, so prefer setting topicId in new code
  lessonId?: number | null;
  topicId?: number | null;
  levelId: number;
  questionTypeId?: number | null;
  skillId?: number | null;
  quantity: number;
}
