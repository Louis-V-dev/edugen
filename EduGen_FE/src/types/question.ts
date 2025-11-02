// Question types matching backend
import type { LevelResponse } from './level';

export interface QuestionOption {
  optionId: string;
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
  questionId: string;
  questionType: 'MULTIPLE_CHOICE' | 'ESSAY';
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  level: LevelResponse; // Changed from enum string to LevelResponse object
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  options?: QuestionOption[];
  points?: number;
}

export interface QuestionForm {
  questionType: string;
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  levelId: number; // Changed from level string to levelId number
  options?: Array<{
    optionText: string;
    explanationOption?: string;
    isCorrect: boolean;
  }>;
}
