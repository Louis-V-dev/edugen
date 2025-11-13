// Level types matching backend

/**
 * Level (Difficulty) Enum - 4 mức độ cố định
 */
export enum DifficultyLevel {
  NHAN_BIET = 'Nhận biết',
  THONG_HIEU = 'Thông hiểu',
  VAN_DUNG = 'Vận dụng',
  VAN_DUNG_CAO = 'Vận dụng cao',
}

/**
 * Difficulty Level Options cho select
 */
export const DIFFICULTY_LEVEL_OPTIONS = [
  { value: DifficultyLevel.NHAN_BIET, label: DifficultyLevel.NHAN_BIET },
  { value: DifficultyLevel.THONG_HIEU, label: DifficultyLevel.THONG_HIEU },
  { value: DifficultyLevel.VAN_DUNG, label: DifficultyLevel.VAN_DUNG },
  { value: DifficultyLevel.VAN_DUNG_CAO, label: DifficultyLevel.VAN_DUNG_CAO },
];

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

