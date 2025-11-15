// Gemini AI types

import { DifficultyLevel } from './level';
import { QuestionType } from './question';

/**
 * Generate Question Request - matches BE GenerateRequest
 * POST /api/gemini/generate
 */
export interface GenerateQuestionRequest {
  gradeId?: number; // ID của Grade entity - BE sẽ tự động lấy grade level và lưu vào DB
  lessonId?: number; // ID của Lesson entity - BE sẽ tự động lấy lesson name (topic) và lưu vào DB
  skillId: number; // ID của Skill - Kỹ năng (bắt buộc)
  levelId: number; // ID của Level - Mức độ (bắt buộc): "Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao"
  count: number; // Số lượng câu hỏi cần generate
  questionType: QuestionType; // "MULTIPLE_CHOICE" hoặc "ESSAY"
  explanationText?: string; // Giải thích (tùy chọn)
  passageId?: number; // ID của Passage - Chỉ dùng khi tạo câu hỏi cho bài đọc
  customPrompt?: string; // Custom prompt cho AI - chỉ dùng khi tạo câu hỏi cho bài đọc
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

/**
 * Generate Lesson Plan Request - matches BE GenerateLessonPlanRequest
 * POST /api/gemini/lesson-plan/generate
 */
export interface GenerateLessonPlanRequest {
  gradeId: number; // Required
  lessonId: number; // Required
  duration?: number; // Optional, in minutes
  students?: number; // Optional, number of students
  subject?: string; // Optional, default "Ngữ văn"
}

/**
 * Generate Lesson Plan Response - matches BE ApiResponse<LessonPlanResponse>
 */
export interface GenerateLessonPlanResponse {
  success: boolean;
  message: string;
  data?: {
    id: string;
    gradeId?: number;
    lessonId?: number;
    title: string;
    duration?: number;
    students?: number;
    objectives: string[];
    materials: string[];
    activities: Array<{
      uid?: string;
      title: string;
      description?: string;
      duration?: number;
      type: string;
      order: number;
    }>;
    assessment?: {
      type: string;
      questions: string[];
      criteria: string[];
      points?: number;
    };
    status: string;
  };
  timestamp?: string;
}

