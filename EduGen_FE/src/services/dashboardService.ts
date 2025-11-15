import type { ApiResponse } from '../types/api';
import type { DashboardSummaryResponse, TimeSeriesChartResponse, ChartFilterType, StudentSubmissionResponse } from '../types/dashboard';
import { apiClient } from './api';
import { DASHBOARD, SUMMARY, CHARTS, LESSON_PLANS, QUESTIONS, USERS, STUDENT, SUBMISSIONS, EXAMS, CLASSROOMS, TOPICS, GRADES, CURRICULUMS, MATRICES, ACCOUNTS } from '../constants/dashboardConstant';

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

  /**
   * Lấy chart data cho đề thi
   * GET /api/dashboard/charts/exams
   */
  getExamsChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${EXAMS}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get exams chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getExamsChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho lớp học
   * GET /api/dashboard/charts/classrooms
   */
  getClassroomsChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${CLASSROOMS}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get classrooms chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getClassroomsChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho chủ đề
   * GET /api/dashboard/charts/topics
   */
  getTopicsChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${TOPICS}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get topics chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getTopicsChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho khối lớp
   * GET /api/dashboard/charts/grades
   */
  getGradesChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${GRADES}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get grades chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getGradesChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho khung chương trình
   * GET /api/dashboard/charts/curriculums
   */
  getCurriculumsChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${CURRICULUMS}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get curriculums chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getCurriculumsChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho ma trận
   * GET /api/dashboard/charts/matrices
   */
  getMatricesChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${MATRICES}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get matrices chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getMatricesChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy chart data cho tài khoản
   * GET /api/dashboard/charts/accounts
   */
  getAccountsChart: async (
    filterType: ChartFilterType = 'MONTH',
    startDate?: string,
    endDate?: string
  ): Promise<TimeSeriesChartResponse> => {
    try {
      const params = new URLSearchParams();
      params.append('filterType', filterType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/${CHARTS}/${ACCOUNTS}?${params.toString()}`;

      const response = await apiClient.get<ApiResponse<TimeSeriesChartResponse>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get accounts chart: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getAccountsChart:`, error);
      throw error;
    }
  },

  /**
   * Lấy danh sách submissions/exams của học sinh
   * GET /api/dashboard/student/submissions?filter=today|week|month|all&classroomId=xxx
   */
  getStudentSubmissions: async (filter: string = 'all', classroomId?: number): Promise<StudentSubmissionResponse[]> => {
    try {
      const params = new URLSearchParams();
      params.append('filter', filter);
      if (classroomId !== undefined && classroomId !== null) {
        params.append('classroomId', classroomId.toString());
      }

      const url = `/${DASHBOARD}/${STUDENT}/${SUBMISSIONS}?${params.toString()}`;

      if (import.meta.env.DEV) {
        console.log(`📊 Fetching student submissions: ${url}`);
      }

      const response = await apiClient.get<ApiResponse<StudentSubmissionResponse[]>>(url);

      if (import.meta.env.DEV) {
        console.log(`📊 Student submissions response:`, response.data);
      }

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error(`❌ Error fetching student submissions:`, errorMessage);
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return Array.isArray(response.data.data) ? response.data.data : [];
      }

      console.error(`❌ Invalid response structure:`, response.data);
      throw new Error('Failed to get student submissions: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getStudentSubmissions:`, error);
      throw error;
    }
  },

  /**
   * Lấy báo cáo doanh thu
   * GET /api/dashboard/revenue/report
   */
  getRevenueReport: async (startDate?: string, endDate?: string): Promise<any> => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/revenue/report${params.toString() ? '?' + params.toString() : ''}`;

      const response = await apiClient.get<ApiResponse<any>>(url);

      if (response.status >= 400) {
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }

      if (response.data?.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get revenue report: Invalid response structure');
    } catch (error: any) {
      console.error(`❌ Error in getRevenueReport:`, error);
      throw error;
    }
  },

  /**
   * Xuất báo cáo doanh thu ra file Excel
   * GET /api/dashboard/revenue/report/export
   */
  exportRevenueReport: async (startDate?: string, endDate?: string): Promise<void> => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = `/${DASHBOARD}/revenue/report/export${params.toString() ? '?' + params.toString() : ''}`;

      const response = await apiClient.get(url, {
        responseType: 'blob',
      });

      // Create blob link to download
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `revenue_report_${startDate || 'all'}_to_${endDate || 'all'}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(link.href);
    } catch (error: any) {
      console.error(`❌ Error in exportRevenueReport:`, error);
      throw error;
    }
  },
};

