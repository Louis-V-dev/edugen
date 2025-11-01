import axios from 'axios';
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import type {
  ApiResponse,
  PaginatedResponse,
  LessonPlanResponseDto,
  LessonPlanPayload,
  User,
  Grade,
  Lesson,
  LevelResponse,
} from '../types';
import { API_BASE_URL } from '../constants/apiConstants';

export type { LevelResponse };

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true,
  // Allow all status codes to pass through so we can handle them in interceptors
  validateStatus: () => true
});

// Request interceptor: Add access token to headers
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('access_token') : null;

    // Log URL và token status để debug
    const finalUrl = config.baseURL 
      ? (config.url?.startsWith('/') ? `${config.baseURL}${config.url}` : `${config.baseURL}/${config.url}`)
      : config.url;
    console.log("🟢 Request:", {
      url: finalUrl,
      hasToken: !!token,
      tokenLength: token?.length || 0
    });

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn("⚠️ No access token found in localStorage for request to:", finalUrl);
    }

    return config;
  },
  (error) => {
    console.error("❌ Lỗi trong request interceptor:", error);
    return Promise.reject(error);
  }
);

// Response interceptor: Auto-refresh token on 401
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 403 Forbidden - User doesn't have permission
    if (error.response?.status === 403) {
      console.error("🚫 403 Forbidden:", {
        url: originalRequest?.url,
        message: error.response?.data?.message || "Bạn không có quyền truy cập tài nguyên này",
        status: error.response.status
      });
      
      // Redirect to login page if we're on admin pages
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
        console.warn("⚠️ 403 Forbidden on admin route, redirecting to login");
        // Clear tokens
        window.localStorage.removeItem('access_token');
        window.localStorage.removeItem('refresh_token');
        window.location.href = '/admin/login?error=403';
      }
      
      // Create a more informative error
      const errorMessage = error.response?.data?.message || "Bạn không có quyền truy cập. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.";
      error.message = errorMessage;
      return Promise.reject(error);
    }

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for the ongoing refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return axiosInstance(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = typeof window !== 'undefined' ? window.localStorage.getItem('refresh_token') : null;
      
      if (!refreshToken) {
        // No refresh token available, logout
        console.warn("⚠️ No refresh token found, redirecting to login");
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('access_token');
          window.localStorage.removeItem('refresh_token');
          
          // Redirect to appropriate login page based on current route
          const isAdminRoute = window.location.pathname.startsWith('/admin');
          window.location.href = isAdminRoute ? '/admin/login?error=401' : '/client/login?error=401';
        }
        return Promise.reject(error);
      }

      try {
        // Call refresh token endpoint
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          token: refreshToken
        });

        if (response.data?.success && response.data.data) {
          const { token: newAccessToken, refreshToken: newRefreshToken } = response.data.data;
          
          // Save new tokens
          if (typeof window !== 'undefined') {
            window.localStorage.setItem('access_token', newAccessToken);
            window.localStorage.setItem('refresh_token', newRefreshToken);
          }
          
          // Update authorization header
          axiosInstance.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
          originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;
          
          processQueue(null, newAccessToken);
          isRefreshing = false;
          
          // Retry original request with new token
          return axiosInstance(originalRequest);
        } else {
          throw new Error('Token refresh failed');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        
        // Refresh failed, logout
        console.warn("⚠️ Token refresh failed, redirecting to login");
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('access_token');
          window.localStorage.removeItem('refresh_token');
          
          // Redirect to appropriate login page based on current route
          const isAdminRoute = window.location.pathname.startsWith('/admin');
          window.location.href = isAdminRoute ? '/admin/login?error=401' : '/client/login?error=401';
        }
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API methods wrapper object
export const apiClient = {
  // Auth endpoints
  async login(username: string, password: string): Promise<ApiResponse<{ token: string; role: string }>> {
    const response = await axiosInstance.post<ApiResponse<{ token: string; role: string }>>('/auth/login', { username, password });
    
    // Check for error status codes
    if (response.status >= 400) {
      const error: any = new Error(response.data?.message || 'Đã xảy ra lỗi khi đăng nhập');
      error.response = response;
      throw error;
    }
    
    return response.data;
  },

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await axiosInstance.post<ApiResponse<{ user: User; token: string }>>('/auth/register', userData);
    return response.data;
  },

  async logout(): Promise<ApiResponse<null>> {
    const response = await axiosInstance.post<ApiResponse<null>>('/auth/logout');
    return response.data;
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await axiosInstance.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },

  // Lesson Plan endpoints
  async getLessonPlans(params?: {
    page?: number;
    limit?: number;
    grade?: string;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<LessonPlanResponseDto>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/lesson-plans?${queryString}` : '/lesson-plans';
    const response = await axiosInstance.get<ApiResponse<PaginatedResponse<LessonPlanResponseDto>>>(endpoint);
    return response.data;
  },

  async getLessonPlan(id: string): Promise<ApiResponse<LessonPlanResponseDto>> {
    const response = await axiosInstance.get<ApiResponse<LessonPlanResponseDto>>(`/lesson-plans/${id}`);
    return response.data;
  },

  async createLessonPlan(lessonPlan: LessonPlanPayload): Promise<ApiResponse<LessonPlanResponseDto>> {
    const response = await axiosInstance.post<ApiResponse<LessonPlanResponseDto>>('/lesson-plans', lessonPlan);
    return response.data;
  },

  async updateLessonPlan(id: string, lessonPlan: LessonPlanPayload): Promise<ApiResponse<LessonPlanResponseDto>> {
    const response = await axiosInstance.put<ApiResponse<LessonPlanResponseDto>>(`/lesson-plans/${id}`, lessonPlan);
    return response.data;
  },

  async deleteLessonPlan(id: string): Promise<ApiResponse<null>> {
    const response = await axiosInstance.delete<ApiResponse<null>>(`/lesson-plans/${id}`);
    return response.data;
  },

  async getGrades(): Promise<Grade[]> {
    const response = await axiosInstance.get<ApiResponse<Grade[]> | Grade[]>('/grades');
    if (Array.isArray(response.data)) {
      return response.data;
    }
    if (response.data && typeof response.data === 'object' && 'data' in response.data && Array.isArray((response.data as any).data)) {
      return (response.data as any).data;
    }
    return [];
  },

  async getLessons(): Promise<Lesson[]> {
    const response = await axiosInstance.get<ApiResponse<Lesson[]> | Lesson[]>('/lessons');
    if (Array.isArray(response.data)) {
      return response.data;
    }
    if (response.data && typeof response.data === 'object' && 'data' in response.data && Array.isArray((response.data as any).data)) {
      return (response.data as any).data;
    }
    return [];
  },

  // Question endpoints
  async searchQuestions(params?: {
    keyword?: string;
    page?: number;
    size?: number;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    const endpoint = searchParams.toString() ? `/questions/search?${searchParams.toString()}` : '/questions/search';
    const response = await axiosInstance.get<ApiResponse<PaginatedResponse<any>>>(endpoint);
    
    // Check for error status codes
    if (response.status >= 400) {
      const error: any = new Error(response.status === 403 
        ? 'Bạn không có quyền truy cập. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.'
        : response.data?.message || 'Đã xảy ra lỗi');
      error.response = response;
      throw error;
    }
    
    return response.data;
  },

  async getQuestion(id: string): Promise<ApiResponse<any>> {
    const response = await axiosInstance.get<ApiResponse<any>>(`/questions/${id}`);
    return response.data;
  },

  async createQuestion(question: any): Promise<ApiResponse<any>> {
    const response = await axiosInstance.post<ApiResponse<any>>('/questions', question);
    return response.data;
  },

  async updateQuestion(id: string, question: any): Promise<ApiResponse<any>> {
    const response = await axiosInstance.put<ApiResponse<any>>(`/questions/${id}`, question);
    return response.data;
  },

  async deleteQuestion(id: string): Promise<ApiResponse<null>> {
    const response = await axiosInstance.delete<ApiResponse<null>>(`/questions/${id}`);
    return response.data;
  },

  async restoreQuestion(id: string): Promise<ApiResponse<null>> {
    const response = await axiosInstance.put<ApiResponse<null>>(`/questions/${id}/restore`);
    return response.data;
  },

  async getQuestionLevels(): Promise<ApiResponse<LevelResponse[]>> {
    const response = await axiosInstance.get<ApiResponse<LevelResponse[]>>('/questions/levels');
    
    // Check for error status codes
    if (response.status >= 400) {
      const error: any = new Error(response.status === 403 
        ? 'Bạn không có quyền truy cập. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.'
        : response.data?.message || 'Đã xảy ra lỗi');
      error.response = response;
      throw error;
    }
    
    return response.data;
  },

  // Option endpoints
  async getOptions(params?: {
    page?: number;
    size?: number;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    const endpoint = searchParams.toString() ? `/options?${searchParams.toString()}` : '/options';
    const response = await axiosInstance.get<ApiResponse<PaginatedResponse<any>>>(endpoint);
    return response.data;
  },

  async searchOptions(keyword: string, params?: {
    page?: number;
    size?: number;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const searchParams = new URLSearchParams({ keyword });
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    const response = await axiosInstance.get<ApiResponse<PaginatedResponse<any>>>(`/options/search?${searchParams.toString()}`);
    return response.data;
  },

  async getOption(id: string): Promise<ApiResponse<any>> {
    const response = await axiosInstance.get<ApiResponse<any>>(`/options/${id}`);
    return response.data;
  },

  async getOptionsByQuestion(questionId: string): Promise<ApiResponse<any[]>> {
    const response = await axiosInstance.get<ApiResponse<any[]>>(`/options/question/${questionId}`);
    return response.data;
  },

  async createOption(option: any): Promise<ApiResponse<any>> {
    const response = await axiosInstance.post<ApiResponse<any>>('/options', option);
    return response.data;
  },

  async updateOption(id: string, option: any): Promise<ApiResponse<any>> {
    const response = await axiosInstance.put<ApiResponse<any>>(`/options/${id}`, option);
    return response.data;
  },

  async deleteOption(id: string): Promise<ApiResponse<null>> {
    const response = await axiosInstance.delete<ApiResponse<null>>(`/options/${id}`);
    return response.data;
  },

  // Question Type endpoints
  async getQuestionTypes(): Promise<ApiResponse<string[]>> {
    const response = await axiosInstance.get<ApiResponse<string[]>>('/question-types');
    
    // Check for error status codes
    if (response.status >= 400) {
      const error: any = new Error(response.status === 403 
        ? 'Bạn không có quyền truy cập. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.'
        : response.data?.message || 'Đã xảy ra lỗi');
      error.response = response;
      throw error;
    }
    
    return response.data;
  },

  async getQuestionTypeDetails(): Promise<ApiResponse<any[]>> {
    const response = await axiosInstance.get<ApiResponse<any[]>>('/question-types/details');
    
    // Check for error status codes
    if (response.status >= 400) {
      const error: any = new Error(response.status === 403 
        ? 'Bạn không có quyền truy cập. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.'
        : response.data?.message || 'Đã xảy ra lỗi');
      error.response = response;
      throw error;
    }
    
    return response.data;
  },

  // Level endpoints
  async getLevels(): Promise<LevelResponse[]> {
    const response = await axiosInstance.get<LevelResponse[]>('/levels');
    
    // Check for error status codes
    if (response.status >= 400) {
      const error: any = new Error(response.status === 403 
        ? 'Bạn không có quyền truy cập. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.'
        : 'Đã xảy ra lỗi');
      error.response = response;
      throw error;
    }
    
    // Backend returns List<LevelResponse> directly (not wrapped in ApiResponse)
    if (Array.isArray(response.data)) {
      return response.data;
    }
    // If wrapped in ApiResponse, extract data
    if (response.data && typeof response.data === 'object' && 'data' in response.data && Array.isArray((response.data as any).data)) {
      return (response.data as any).data;
    }
    return [];
  },

  async getLevel(id: number): Promise<LevelResponse> {
    const response = await axiosInstance.get<LevelResponse>(`/levels/${id}`);
    return response.data;
  },

  async createLevel(level: { name: string }): Promise<LevelResponse> {
    const response = await axiosInstance.post<LevelResponse>('/levels', level);
    return response.data;
  },

  async updateLevel(id: number, level: { name: string }): Promise<LevelResponse> {
    const response = await axiosInstance.put<LevelResponse>(`/levels/${id}`, level);
    return response.data;
  },

  async deleteLevel(id: number): Promise<void> {
    await axiosInstance.delete<void>(`/levels/${id}`);
  },

  async restoreLevel(id: number): Promise<LevelResponse> {
    const response = await axiosInstance.put<LevelResponse>(`/levels/${id}/restore`);
    return response.data;
  },

  // Dashboard endpoints
  async getDashboardStats(): Promise<ApiResponse<{
    totalLessonPlans: number;
    totalQuestions: number;
    activeUsers: number;
    completionRate: number;
  }>> {
    const response = await axiosInstance.get<ApiResponse<{
      totalLessonPlans: number;
      totalQuestions: number;
      activeUsers: number;
      completionRate: number;
    }>>('/dashboard/stats');
    return response.data;
  },

  async getRecentActivities(): Promise<ApiResponse<Array<{
    id: string;
    type: string;
    title: string;
    user: string;
    time: string;
    status: string;
  }>>> {
    const response = await axiosInstance.get<ApiResponse<Array<{
      id: string;
      type: string;
      title: string;
      user: string;
      time: string;
      status: string;
    }>>>('/dashboard/activities');
    return response.data;
  },

  // Utility methods
  setToken(token: string | null) {
    if (token) {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('access_token', token);
      }
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('access_token');
        window.localStorage.removeItem('refresh_token');
      }
      delete axiosInstance.defaults.headers.common['Authorization'];
    }
  },

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('access_token');
    }
    return null;
  },
};

// Export as default for backward compatibility
export default apiClient;
