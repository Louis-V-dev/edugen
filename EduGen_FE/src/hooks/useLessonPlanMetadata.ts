import { useEffect, useState, useCallback } from 'react';
import { metadataService } from '../services/metadataService';
import type { Grade, Lesson } from '../types';

interface LessonPlanMetadataState {
  grades: Grade[];
  lessons: Lesson[];
  isLoading: boolean;
  error: string | null;
}

export const useLessonPlanMetadata = () => {
  const [state, setState] = useState<LessonPlanMetadataState>({
    grades: [],
    lessons: [],
    isLoading: false,
    error: null,
  });

  const loadMetadata = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const [grades, lessons] = await Promise.all([
        metadataService.getGrades(),
        metadataService.getLessons(),
      ]);

      setState({
        grades,
        lessons,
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
    grades: state.grades,
    lessons: state.lessons,
    isLoading: state.isLoading,
    error: state.error,
    reload: loadMetadata,
  };
};

