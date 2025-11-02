// Level types matching backend

/**
 * LevelResponse - matches BE LevelResponse
 * GET /api/levels, GET /api/levels/{id}, POST /api/levels, PUT /api/levels/{id}
 */
export interface LevelResponse {
  id: number; // Long in BE
  name: string;
  displayOrder?: number | null; // Integer in BE, nullable
  isDeleted?: boolean | null; // Boolean in BE, nullable
  isActive?: boolean | null; // Boolean in BE, nullable
}

