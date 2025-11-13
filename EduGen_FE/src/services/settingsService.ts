import {
  SETTINGS,
  SECTION,
  RESTORE,
  ERROR_HTTP,
  ERROR_CREATE_SETTING,
  ERROR_UPDATE_SETTING,
  ERROR_DELETE_SETTING,
  ERROR_RESTORE_SETTING,
} from '../constants/settingsConstant';
import type { SettingsResponse, SettingsRequest } from '../types';
import { apiClient } from './api';

// Use relative base; apiClient has baseURL configured
const API_BASE = `/${SETTINGS}`;

export const settingsService = {
  getAll: async (): Promise<SettingsResponse[]> => {
    const response = await apiClient.get<any>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(ERROR_HTTP.replace('{status}', response.status.toString()).replace('{statusText}', response.statusText));
    }
    
    // Backend returns ApiResponse wrapper
    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data : [];
  },

  getById: async (id: number): Promise<SettingsResponse> => {
    const response = await apiClient.get<any>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(ERROR_HTTP.replace('{status}', response.status.toString()).replace('{statusText}', response.statusText));
    }
    
    const data = response.data?.data || response.data;
    return data;
  },

  getBySectionKey: async (sectionKey: string): Promise<SettingsResponse | null> => {
    try {
      const response = await apiClient.get<any>(`${API_BASE}/${SECTION}/${sectionKey}`);
      if (response.status >= 400) {
        // Treat any non-success as missing section; let UI fallback
        return null;
      }
      const data = response.data?.data || response.data;
      return data;
    } catch {
      // Network or unexpected error → fallback null
      return null;
    }
  },

  create: async (data: SettingsRequest): Promise<SettingsResponse> => {
    const response = await apiClient.post<any>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || ERROR_CREATE_SETTING);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },

  update: async (id: number, data: SettingsRequest): Promise<SettingsResponse> => {
    const response = await apiClient.put<any>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || ERROR_UPDATE_SETTING);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },

  updateBySectionKey: async (sectionKey: string, data: SettingsRequest): Promise<SettingsResponse> => {
    const response = await apiClient.put<any>(`${API_BASE}/${SECTION}/${sectionKey}`, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || ERROR_UPDATE_SETTING);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },

  delete: async (id: number): Promise<void> => {
    const response = await apiClient.delete(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || ERROR_DELETE_SETTING);
    }
  },

  restore: async (id: number): Promise<SettingsResponse> => {
    const response = await apiClient.put<any>(`${API_BASE}/${id}/${RESTORE}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || ERROR_RESTORE_SETTING);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },
};

