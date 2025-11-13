import type { QuestionTypeDetail } from '../types';

export const QUESTION_TYPE_DETAILS: QuestionTypeDetail[] = [
  {
    id: 1,
    name: 'MULTIPLE_CHOICE',
    displayName: 'Trắc nghiệm',
    description: 'Câu hỏi nhiều lựa chọn với một đáp án đúng.',
    requiresOptions: true,
    isActive: true,
    isDeleted: false,
  },
  {
    id: 2,
    name: 'ESSAY',
    displayName: 'Tự luận',
    description: 'Câu hỏi yêu cầu học sinh trả lời tự do, dạng viết.',
    requiresOptions: false,
    isActive: true,
    isDeleted: false,
  },
];

export const QUESTION_TYPE_DETAIL_MAP = new Map(
  QUESTION_TYPE_DETAILS.map((detail) => [detail.name.toUpperCase(), detail]),
);

