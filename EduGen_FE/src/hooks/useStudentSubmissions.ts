import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../services/dashboardService';
import type { StudentSubmissionResponse } from '../types/dashboard';

type SubmissionFilter = 'today' | 'week' | 'month' | 'all';

export const useStudentSubmissions = (filter: SubmissionFilter = 'all', classroomId?: number) => {
  const [submissions, setSubmissions] = useState<StudentSubmissionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getStudentSubmissions(filter, classroomId);
      setSubmissions(data || []);
    } catch (err) {
      console.error('Error fetching student submissions:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách submissions';
      setError(message);
      setSubmissions([]);
    } finally {
      setIsLoading(false);
    }
  }, [filter, classroomId]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const refetch = useCallback(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  return {
    submissions,
    isLoading,
    error,
    refetch,
  };
};

