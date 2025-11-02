import { API_BASE_URL } from '../constants/apiConstants';
import { LEVELS, RESTORE } from '../constants/levelConstant';
import type { LevelResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${LEVELS}`;


export interface LevelRequest {
  name: string;
}

export const levelService = {

  getLevels: async (): Promise<LevelResponse[]> => {
    const response = await apiClient.get<LevelResponse[]>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return Array.isArray(response.data) ? response.data : [];
  },


  getLevel: async (id: number): Promise<LevelResponse> => {
    const response = await apiClient.get<LevelResponse>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },


  createLevel: async (data: LevelRequest): Promise<LevelResponse> => {
    const response = await apiClient.post<LevelResponse>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },


  updateLevel: async (id: number, data: LevelRequest): Promise<LevelResponse> => {
    const response = await apiClient.put<LevelResponse>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },

 
  deleteLevel: async (id: number): Promise<void> => {
    const response = await apiClient.delete(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  },


  restoreLevel: async (id: number): Promise<LevelResponse> => {
    const response = await apiClient.put<LevelResponse>(`${API_BASE}/${id}/${RESTORE}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },
};

