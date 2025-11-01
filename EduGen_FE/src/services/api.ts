import type {
  ApiResponse,
  PaginatedResponse,
  LessonPlanResponseDto,
  LessonPlanPayload,
  Question,
  User,
  Grade,
  Lesson,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        const message = typeof data === 'object' && data !== null && 'message' in data
          ? String((data as { message?: unknown }).message)
          : 'An error occurred';
        throw new Error(message);
      }

      return data as T;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'An error occurred');
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request<ApiResponse<{ user: User; token: string }>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>('/auth/logout', {
      method: 'POST',
    });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request<ApiResponse<User>>('/auth/me');
  }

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
    return this.request<ApiResponse<PaginatedResponse<LessonPlanResponseDto>>>(endpoint);
  }

  async getLessonPlan(id: string): Promise<ApiResponse<LessonPlanResponseDto>> {
    return this.request<ApiResponse<LessonPlanResponseDto>>(`/lesson-plans/${id}`);
  }

  async createLessonPlan(lessonPlan: LessonPlanPayload): Promise<ApiResponse<LessonPlanResponseDto>> {
    return this.request<ApiResponse<LessonPlanResponseDto>>('/lesson-plans', {
      method: 'POST',
      body: JSON.stringify(lessonPlan),
    });
  }

  async updateLessonPlan(id: string, lessonPlan: LessonPlanPayload): Promise<ApiResponse<LessonPlanResponseDto>> {
    return this.request<ApiResponse<LessonPlanResponseDto>>(`/lesson-plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(lessonPlan),
    });
  }

  async deleteLessonPlan(id: string): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>(`/lesson-plans/${id}`, {
      method: 'DELETE',
    });
  }

  async getGrades(): Promise<Grade[]> {
    const response = await this.request<ApiResponse<Grade[]> | Grade[]>('/grades');
    if (Array.isArray(response)) {
      return response;
    }
    if (response && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  }

  async getLessons(): Promise<Lesson[]> {
    const response = await this.request<ApiResponse<Lesson[]> | Lesson[]>('/lessons');
    if (Array.isArray(response)) {
      return response;
    }
    if (response && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  }

  // Question endpoints
  async getQuestions(params?: {
    page?: number;
    limit?: number;
    type?: string;
    difficulty?: string;
    subject?: string;
    grade?: string;
    tags?: string[];
  }): Promise<ApiResponse<PaginatedResponse<Question>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (Array.isArray(value)) {
            value.forEach(v => searchParams.append(key, v));
          } else {
            searchParams.append(key, value.toString());
          }
        }
      });
    }
    return this.request<ApiResponse<PaginatedResponse<Question>>>(`/questions?${searchParams.toString()}`);
  }

  async getQuestion(id: string): Promise<ApiResponse<Question>> {
    return this.request<ApiResponse<Question>>(`/questions/${id}`);
  }

  async createQuestion(question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Question>> {
    return this.request<ApiResponse<Question>>('/questions', {
      method: 'POST',
      body: JSON.stringify(question),
    });
  }

  async updateQuestion(id: string, question: Partial<Question>): Promise<ApiResponse<Question>> {
    return this.request<ApiResponse<Question>>(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(question),
    });
  }

  async deleteQuestion(id: string): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>(`/questions/${id}`, {
      method: 'DELETE',
    });
  }

  // Dashboard endpoints
  async getDashboardStats(): Promise<ApiResponse<{
    totalLessonPlans: number;
    totalQuestions: number;
    activeUsers: number;
    completionRate: number;
  }>> {
    return this.request<ApiResponse<{
      totalLessonPlans: number;
      totalQuestions: number;
      activeUsers: number;
      completionRate: number;
    }>>('/dashboard/stats');
  }

  async getRecentActivities(): Promise<ApiResponse<Array<{
    id: string;
    type: string;
    title: string;
    user: string;
    time: string;
    status: string;
  }>>> {
    return this.request<ApiResponse<Array<{
      id: string;
      type: string;
      title: string;
      user: string;
      time: string;
      status: string;
    }>>>('/dashboard/activities');
  }

  // Utility methods
  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
