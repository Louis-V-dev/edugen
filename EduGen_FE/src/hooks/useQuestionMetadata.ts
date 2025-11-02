import { useEffect, useState, useCallback } from 'react';
import { metadataService } from '../services/metadataService';
import { questionTypeService } from '../services/questionTypeService';
import type { LevelResponse, QuestionTypeDetail } from '../types';

interface QuestionMetadataState {
  questionLevels: LevelResponse[];
  questionTypeDetails: QuestionTypeDetail[];
  isLoading: boolean;
  error: string | null;
}

export const useQuestionMetadata = () => {
  const [state, setState] = useState<QuestionMetadataState>({
    questionLevels: [],
    questionTypeDetails: [],
    isLoading: false,
    error: null,
  });

  const loadMetadata = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const [levels, typeDetails] = await Promise.all([
        metadataService.getQuestionLevels(),
        questionTypeService.getQuestionTypeDetails(),
      ]);

      setState({
        questionLevels: levels,
        questionTypeDetails: typeDetails,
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
    questionTypeDetails: state.questionTypeDetails,
    isLoading: state.isLoading,
    error: state.error,
    reload: loadMetadata,
  };
};

