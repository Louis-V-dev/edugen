// Gemini AI types

import { DifficultyLevel } from './level';
import { QuestionType } from './question';

/**
 * Generate Question Request - matches BE GenerateRequest
 * POST /api/gemini/generate
 */
export interface GenerateQuestionRequest {
  gradeId: number; // ID của Grade entity - BE sẽ tự động lấy grade level và lưu vào DB
  lessonId: number; // ID của Lesson entity - BE sẽ tự động lấy lesson name (topic) và lưu vào DB
  difficulty: DifficultyLevel; // Level name: "Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao"
  count: number; // Số lượng câu hỏi cần generate
  questionType: QuestionType; // "MULTIPLE_CHOICE" hoặc "ESSAY"
}

/**
 * Generate Question Response - matches BE ApiResponse<String>
 */
export interface GenerateQuestionResponse {
  success: boolean;
  message: string;
  data?: string;
  timestamp?: string;
}

