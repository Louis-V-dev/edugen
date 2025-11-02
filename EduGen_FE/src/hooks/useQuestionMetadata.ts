import { useEffect, useState, useCallback } from 'react';
import { metadataService } from '../services/metadataService';
import { questionTypeService } from '../services/questionTypeService';
import type { LevelResponse } from '../types';

interface QuestionMetadataState {
  questionLevels: LevelResponse[];
  questionTypes: string[];
  isLoading: boolean;
  error: string | null;
}

export const useQuestionMetadata = () => {
  const [state, setState] = useState<QuestionMetadataState>({
    questionLevels: [],
    questionTypes: [],
    isLoading: false,
    error: null,
  });

  const loadMetadata = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const [levels, types] = await Promise.all([
        metadataService.getQuestionLevels(),
        questionTypeService.getQuestionTypes(),
      ]);

      setState({
        questionLevels: levels,
        questionTypes: types,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Không thể tải dữ liệu tham chiếu';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  useEffect(() => {
    void loadMetadata();
  }, [loadMetadata]);

  return {
    questionLevels: state.questionLevels,
    questionTypes: state.questionTypes,
    isLoading: state.isLoading,
    error: state.error,
    reload: loadMetadata,
  };
};

