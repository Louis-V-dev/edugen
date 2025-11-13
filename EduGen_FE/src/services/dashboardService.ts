import type { ApiResponse } from '../types/api';
import type { DashboardSummaryResponse, TimeSeriesChartResponse, ChartFilterType } from '../types/dashboard';
import { apiClient } from './api';
import { DASHBOARD, SUMMARY, CHARTS, LESSON_PLANS, QUESTIONS, USERS } from '../constants/dashboardConstant';

export const dashboardService = {
  /**
   * Lấy thông tin tổng quan dashboard
   * GET /api/dashboard/summary
   */
  getDashboardSummary: async (): Promise<DashboardSummaryResponse> => {
    const response = await apiClient.get<ApiResponse<DashboardSummaryResponse>>(
      `/${DASHBOARD}/${SUMMARY}`
    );
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error('Failed to get dashboard summary');
  },

  /**
   * Lấy chart data cho giáo án
   * GET /api/dashboard/charts/lesson-plans
   */
  getLessonPlansChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${LESSON_PLANS}?${params.toString()}`;
      
      if (import.meta.env.DEV) {
        console.log(`📊 Fetching lesson plans chart: ${url}`);
      }

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);
      
      if (import.meta.env.DEV) {
        console.log(`📊 Lesson plans chart response:`, response.data);
      }
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error(`❌ Error fetching lesson plans chart:`, errorMessage);
        throw new Error(errorMessage);
      }
      
      if (response.data?.success && response.data.data) {
        return response.data.data;
      }
      
      console.error(`❌ Invalid response structure:`, response.data);
      throw new Error('Failed to get lesson plans chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getLessonPlansChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho câu hỏi
   * GET /api/dashboard/charts/questions
   */
  getQuestionsChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${QUESTIONS}?${params.toString()}`;
      
      if (import.meta.env.DEV) {
        console.log(`📊 Fetching questions chart: ${url}`);
      }

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);
      
      if (import.meta.env.DEV) {
        console.log(`📊 Questions chart response:`, response.data);
      }
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error(`❌ Error fetching questions chart:`, errorMessage);
        throw new Error(errorMessage);
      }
      
      if (response.data?.success && response.data.data) {
        return response.data.data;
      }
      
      console.error(`❌ Invalid response structure:`, response.data);
      throw new Error('Failed to get questions chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getQuestionsChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho người dùng
   * GET /api/dashboard/charts/users
   */
  getUsersChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${USERS}?${params.toString()}`;
      
      if (import.meta.env.DEV) {
        console.log(`📊 Fetching users chart: ${url}`);
      }

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);
      
      if (import.meta.env.DEV) {
        console.log(`📊 Users chart response:`, response.data);
      }
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error(`❌ Error fetching users chart:`, errorMessage);
        throw new Error(errorMessage);
      }
      
      if (response.data?.success && response.data.data) {
        return response.data.data;
      }
      
      console.error(`❌ Invalid response structure:`, response.data);
      throw new Error('Failed to get users chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getUsersChart:`, error);
      throw error;
    }
  },
};

