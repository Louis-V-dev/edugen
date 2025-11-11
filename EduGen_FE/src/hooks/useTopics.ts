import { useCallback, useState } from 'react';
import { topicService } from '../services/topicService';
import type { TopicResponse, TopicRequest } from '../types';

export const useTopics = () => {
  const [topics, setTopics] = useState<TopicResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTopics = useCallback(async (gradeId?: number, semesterId?: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await topicService.getTopics(gradeId, semesterId);
      setTopics(data || []);
    } catch (err) {
      console.error('Error fetching topics:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách chủ đề';
      setError(message);
      setTopics([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTopic = useCallback(async (id: number): Promise<TopicResponse | null> => {
    try {
      const data = await topicService.getTopic(id);
      return data;
    } catch (err) {
      console.error('Error fetching topic:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải chủ đề';
      setError(message);
      return null;
    }
  }, []);

  const createTopic = useCallback(async (data: TopicRequest): Promise<TopicResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await topicService.createTopic(data);
      await fetchTopics();
      return created;
    } catch (err) {
      console.error('Error creating topic:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo chủ đề';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchTopics]);

  const updateTopic = useCallback(async (id: number, data: TopicRequest): Promise<TopicResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await topicService.updateTopic(id, data);
      await fetchTopics();
      return updated;
    } catch (err) {
      console.error('Error updating topic:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật chủ đề';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchTopics]);

  const deleteTopic = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await topicService.deleteTopic(id);
      await fetchTopics();
    } catch (err) {
      console.error('Error deleting topic:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa chủ đề';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchTopics]);

  const restoreTopic = useCallback(async (id: number): Promise<TopicResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await topicService.restoreTopic(id);
      await fetchTopics();
      return restored;
    } catch (err) {
      console.error('Error restoring topic:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục chủ đề';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchTopics]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    topics,
    isLoading,
    error,
    fetchTopics,
    fetchTopic,
    createTopic,
    updateTopic,
    deleteTopic,
    restoreTopic,
    clearError,
  };
};
// Topic API constants
export const TOPICS = 'topic';
export const RESTORE = 'restore';

