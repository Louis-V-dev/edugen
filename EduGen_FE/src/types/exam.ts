export interface ExamTopicSelectionRequest {
  topicId: number;
  lessonIds?: number[];
  lessonId?: number | null; // Single lesson for skill-based selection
  skillId?: number | null; // READING or WRITING
  mode?: 'question' | 'passage'; // Add questions individually or add passage
  passageId?: number | null; // If mode is 'passage'
  selectedQuestionIds?: number[]; // Selected question IDs for each matrix detail (key: matrixDetailId)
}

export interface ExamRequest {
  matrixId: number;
  gradeId?: number | null;
  curriculumSemesterId?: number | null;
  lessonId?: number | null;
  lessonPlanId?: number | null;
  classroomId?: number | null;
  assessmentType?: string | null;
  topicSelections?: ExamTopicSelectionRequest[];
  name: string;
  description?: string;
  durationMinutes: number;
  password?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  alwaysOpen?: boolean | null;
  allowReviewAnswers?: boolean | null;
  allowInstantResult?: boolean | null;
  showScoreDuringExam?: boolean | null;
  maxAttempts?: number | null; // Số lần làm bài tối đa (null = không giới hạn)
}

export interface ExamRequirementDto {
  id: number;
  examId: number;
  matrixDetailId: number;
  topicId?: number | null;
  topicName?: string | null;
  levelId?: number | null;
  levelName?: string | null;
  questionType?: string | null;
  skillId?: number | null;
  skillName?: string | null;
  requiredQuantity: number;
  currentQuantity: number;
  remainingQuantity?: number | null;
  fulfilled: boolean;
  lessonIds?: number[];
  lessonNames?: string[];
}

import type { QuestionOption } from './question';

export interface ExamQuestionResponseDto {
  id: number;
  examId?: number | null;
  questionId?: number | null;
  gradeId?: number | null;
  gradeName?: string | null;
  topicId?: number | null;
  topicName?: string | null;
  lessonId?: number | null;
  lessonName?: string | null;
  levelId?: number | null;
  levelName?: string | null;
  questionType?: string | null;
  questionText: string;
  displayOrder?: number | null;
  points?: number | null;
  examRequirementId?: number | null;
  requiredQuantity?: number | null;
  currentQuantity?: number | null;
  remainingQuantity?: number | null;
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string | null;
  updatedBy?: string | null;
  // Additional fields for exam taking
  skillId?: number | null;
  skillName?: string | null;
  options?: QuestionOption[] | null;
  passageId?: number | null;
  passageContent?: string | null;
}

export interface ExamResponseDto {
  id: number;
  matrix?: {
    id: number;
    gradeId?: number | null;
    gradeName?: string | null;
    name: string;
    assessmentType?: string | null;
    assessmentTypeLabel?: string | null;
    totalQuestions: number;
    details?: Array<{
      id: number;
      topicId?: number | null;
      topicName?: string | null;
      levelId?: number | null;
      levelName?: string | null;
      questionTypeName?: string | null;
      skillId?: number | null;
      skillName?: string | null;
      quantity?: number | null;
    }>;
  } | null;
  gradeId?: number | null;
  curriculumSemesterId?: number | null;
  lessonId?: number | null;
  lessonPlanId?: number | null;
  classroomId?: number | null;
  classroomName?: string | null;
  name: string;
  description?: string | null;
  durationMinutes: number;
  totalPoints: number;
  password?: string | null;
  alwaysOpen?: boolean | null;
  startTime?: string | null;
  endTime?: string | null;
  allowReviewAnswers?: boolean | null;
  allowInstantResult?: boolean | null;
  maxAttempts?: number | null; // Số lần làm bài tối đa (null = không giới hạn)
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string | null;
  updatedBy?: string | null;
  requirements?: ExamRequirementDto[];
  examQuestions?: ExamQuestionResponseDto[];
}

export interface ExamQuestionRequestPayload {
  examId: number;
  examRequirementId: number;
  questionId: number;
  lessonId?: number | null;
  questionText?: string;
  displayOrder?: number;
  points?: number;
}

