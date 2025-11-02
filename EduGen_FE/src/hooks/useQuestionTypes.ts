import { useEffect, useState, useCallback } from 'react';
import { questionTypeService } from '../services/questionTypeService';
import type { QuestionTypeDetail } from '../types/question-type';

interface QuestionTypeState {
  questionTypes: string[];
  questionTypeDetails: QuestionTypeDetail[];
  isLoading: boolean;
  error: string | null;
}

export const useQuestionTypes = () => {
  const [state, setState] = useState<QuestionTypeState>({
    questionTypes: [],
    questionTypeDetails: [],
    isLoading: false,
    error: null,
  });

  const fetchQuestionTypes = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const [types, details] = await Promise.all([
        questionTypeService.getQuestionTypes(),
        questionTypeService.getQuestionTypeDetails(),
      ]);

      setState({
        questionTypes: types,
        questionTypeDetails: details,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Không thể tải danh sách loại câu hỏi';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  const fetchQuestionTypeByName = useCallback(async (name: string): Promise<QuestionTypeDetail | null> => {
    try {
      const detail = await questionTypeService.getQuestionTypeByName(name);
      return detail;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Không thể tải thông tin loại câu hỏi';
      setState((prev) => ({
        ...prev,
        error: errorMessage,
      }));
      return null;
    }
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  useEffect(() => {
    void fetchQuestionTypes();
  }, [fetchQuestionTypes]);

  return {
    questionTypes: state.questionTypes,
    questionTypeDetails: state.questionTypeDetails,
    isLoading: state.isLoading,
    error: state.error,
    fetchQuestionTypes,
    fetchQuestionTypeByName,
    clearError,
  };
};

