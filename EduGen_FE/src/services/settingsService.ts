import { API_BASE_URL } from '../constants/apiConstants';
import { SETTINGS } from '../constants/settingsConstant';
import type { SettingsResponse, SettingsRequest } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${SETTINGS}`;

export const settingsService = {
  getAll: async (): Promise<SettingsResponse[]> => {
    const response = await apiClient.get<any>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Backend returns ApiResponse wrapper
    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data : [];
  },

  getById: async (id: number): Promise<SettingsResponse> => {
    const response = await apiClient.get<any>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = response.data?.data || response.data;
    return data;
  },

  getBySectionKey: async (sectionKey: string): Promise<SettingsResponse | null> => {
    const response = await apiClient.get<any>(`${API_BASE}/section/${sectionKey}`);
    
    if (response.status >= 400 || response.status === 404) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = response.data?.data || response.data;
    return data;
  },

  create: async (data: SettingsRequest): Promise<SettingsResponse> => {
    const response = await apiClient.post<any>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },

  update: async (id: number, data: SettingsRequest): Promise<SettingsResponse> => {
    const response = await apiClient.put<any>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },

  updateBySectionKey: async (sectionKey: string, data: SettingsRequest): Promise<SettingsResponse> => {
    const response = await apiClient.put<any>(`${API_BASE}/section/${sectionKey}`, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },

  delete: async (id: number): Promise<void> => {
    const response = await apiClient.delete(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  },

  restore: async (id: number): Promise<SettingsResponse> => {
    const response = await apiClient.put<any>(`${API_BASE}/${id}/restore`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = response.data?.data || response.data;
    return result;
  },
};

