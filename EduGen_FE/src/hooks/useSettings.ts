import { useCallback, useState } from 'react';
import { settingsService } from '../services/settingsService';
import type { SettingsResponse, SettingsRequest } from '../types';

export const useSettings = () => {
  const [settings, setSettings] = useState<SettingsResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await settingsService.getAll();
      setSettings(data || []);
    } catch (err) {
      console.error('Error fetching settings:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách settings';
      setError(message);
      setSettings([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSettingById = useCallback(async (id: number): Promise<SettingsResponse | null> => {
    try {
      const data = await settingsService.getById(id);
      return data;
    } catch (err) {
      console.error('Error fetching setting:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải setting';
      setError(message);
      return null;
    }
  }, []);

  const fetchSettingBySectionKey = useCallback(async (sectionKey: string): Promise<SettingsResponse | null> => {
    try {
      const data = await settingsService.getBySectionKey(sectionKey);
      return data;
    } catch (err) {
      console.error('Error fetching setting by section key:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải setting';
      setError(message);
      return null;
    }
  }, []);

  const createSetting = useCallback(async (data: SettingsRequest): Promise<SettingsResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await settingsService.create(data);
      await fetchSettings();
      return created;
    } catch (err) {
      console.error('Error creating setting:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo setting';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchSettings]);

  const updateSetting = useCallback(async (id: number, data: SettingsRequest): Promise<SettingsResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await settingsService.update(id, data);
      await fetchSettings();
      return updated;
    } catch (err) {
      console.error('Error updating setting:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật setting';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchSettings]);

  const updateSettingBySectionKey = useCallback(async (
    sectionKey: string, 
    data: SettingsRequest
  ): Promise<SettingsResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await settingsService.updateBySectionKey(sectionKey, data);
      await fetchSettings();
      return updated;
    } catch (err) {
      console.error('Error updating setting by section key:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật setting';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchSettings]);

  const deleteSetting = useCallback(async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await settingsService.delete(id);
      await fetchSettings();
      return true;
    } catch (err) {
      console.error('Error deleting setting:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa setting';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchSettings]);

  const restoreSetting = useCallback(async (id: number): Promise<SettingsResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await settingsService.restore(id);
      await fetchSettings();
      return restored;
    } catch (err) {
      console.error('Error restoring setting:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục setting';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchSettings]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    settings,
    isLoading,
    error,
    fetchSettings,
    fetchSettingById,
    fetchSettingBySectionKey,
    createSetting,
    updateSetting,
    updateSettingBySectionKey,
    deleteSetting,
    restoreSetting,
    clearError,
  };
};

