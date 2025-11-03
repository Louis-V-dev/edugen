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
  lessonId: number;
  levelId: number;
  quantity: number;
}

/**
 * MatrixDetailRequest - matches BE MatrixDetailRequest
 * POST /api/matrix-details, PUT /api/matrix-details/{id}
 */
export interface MatrixDetailRequest {
  matrixId: number;
  lessonId: number;
  levelId: number;
  quantity: number;
}

