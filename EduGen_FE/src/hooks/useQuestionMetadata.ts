import { useEffect, useState, useCallback, useMemo } from 'react';
import { questionTypeService } from '../services/questionTypeService';
import { useLevels } from './useLevels';
import { useQuestionTypes } from './useQuestionTypes';
import type { LevelResponse, QuestionTypeDetail, QuestionTypeResponse } from '../types';

export const useQuestionMetadata = () => {
  const { levels, isLoading: isLevelsLoading, error: levelsError, fetchLevels } = useLevels();
  const { questionTypes, isLoading: isQuestionTypesLoading, error: questionTypesError, fetchQuestionTypes } = useQuestionTypes();

  // Chuyển đổi QuestionTypeResponse[] thành QuestionTypeDetail[]
  // Nếu có endpoint /details thì dùng, nếu không thì chuyển đổi từ /api/question-types
  const questionTypeDetails: QuestionTypeDetail[] = useMemo(() => {
    return questionTypes
      .filter(type => type.isActive && !type.isDeleted)
      .map(type => ({
        name: type.name,
        displayName: type.displayName,
        description: type.description || '',
        // Mặc định: MULTIPLE_CHOICE cần options, các loại khác có thể cần kiểm tra
        requiresOptions: type.name.toUpperCase() === 'MULTIPLE_CHOICE' || 
                        type.name.toUpperCase().includes('CHOICE') ||
                        type.name.toUpperCase().includes('SELECT'),
      }))
      .sort((a, b) => {
        // Sắp xếp theo displayName
        return a.displayName.localeCompare(b.displayName);
      });
  }, [questionTypes]);

  useEffect(() => {
    void fetchLevels();
    void fetchQuestionTypes();
  }, [fetchLevels, fetchQuestionTypes]);

  return {
    questionLevels: levels.filter(level => level.isActive !== false), // Chỉ lấy các mức độ active
    questionTypeDetails,
    isLoading: isLevelsLoading || isQuestionTypesLoading,
    error: levelsError || questionTypesError,
    reload: () => {
      fetchLevels();
      fetchQuestionTypes();
    },
  };
};

