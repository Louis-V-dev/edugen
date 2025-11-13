import { useEffect } from 'react';
import { useLevels } from './useLevels';
import type { QuestionTypeDetail } from '../types';
import { QUESTION_TYPE_DETAILS } from '../constants/questionTypes';

export const useQuestionMetadata = () => {
  const { levels, isLoading: isLevelsLoading, error: levelsError, fetchLevels } = useLevels();
  const questionTypeDetails: QuestionTypeDetail[] = QUESTION_TYPE_DETAILS;

  useEffect(() => {
    void fetchLevels();
  }, [fetchLevels]);

  return {
    questionLevels: levels.filter(level => level.isActive !== false), // Chỉ lấy các mức độ active
    questionTypeDetails,
    isLoading: isLevelsLoading,
    error: levelsError,
    reload: () => {
      fetchLevels();
    },
  };
};
