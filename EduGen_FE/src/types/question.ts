// Question types matching backend
import type { LevelResponse } from './level';

/**
 * Question Type Enum - 2 loại câu hỏi cố định
 */
export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  ESSAY = 'ESSAY',
}

/**
 * Question Type Display Names
 */
export const QUESTION_TYPE_DISPLAY_NAMES: Record<QuestionType, string> = {
  [QuestionType.MULTIPLE_CHOICE]: 'Trắc nghiệm',
  [QuestionType.ESSAY]: 'Tự luận',
};

/**
 * Question Type Options cho select
 */
export const QUESTION_TYPE_OPTIONS = [
  { value: QuestionType.MULTIPLE_CHOICE, label: QUESTION_TYPE_DISPLAY_NAMES[QuestionType.MULTIPLE_CHOICE] },
  { value: QuestionType.ESSAY, label: QUESTION_TYPE_DISPLAY_NAMES[QuestionType.ESSAY] },
];

export interface QuestionOption {
  optionId: number;
  optionText: string;
  explanationOption?: string;
  isCorrect: boolean;
  orderIndex?: number;
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Question {
  questionId: number;
  questionType: QuestionType | 'MULTIPLE_CHOICE' | 'ESSAY';
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  level: LevelResponse; // Changed from enum string to LevelResponse object
  levelId?: number;
  levelName?: string;
  gradeId?: number;
  gradeName?: string;
  lessonId?: number;
  lessonName?: string;
  topicId?: number;
  topicName?: string;
  skillId?: number;
  skillName?: string;
  passageId?: number;
  passageTitle?: string;
  passageContent?: string;
  isDeleted?: boolean;
  isActive?: boolean;
  status?: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'; // Trạng thái duyệt
  createdAt?: string;
  updatedAt?: string;
  options?: QuestionOption[];
}

export interface QuestionForm {
  questionType: string;
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  levelId: number; // Changed from level string to levelId number
  gradeId?: number; // ID của Grade (optional)
  lessonId?: number; // ID của Lesson (optional)
  skillId?: number; // ID của Skill (optional)
  passageId?: number; // ID của Passage (optional)
  options?: Array<{
    optionText: string;
    explanationOption?: string;
    isCorrect: boolean;
  }>;
}
