// Question types matching backend
import type { LevelResponse } from './level';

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
  questionType: 'MULTIPLE_CHOICE' | 'ESSAY';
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
  isDeleted?: boolean;
  isActive?: boolean;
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
  options?: Array<{
    optionText: string;
    explanationOption?: string;
    isCorrect: boolean;
  }>;
}
