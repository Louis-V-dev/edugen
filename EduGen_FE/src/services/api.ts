import type { ApiResponse, PaginatedResponse, LessonPlan, Question, User } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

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
  ): Promise<ApiResponse<T>> {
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
        throw new Error(data.message || 'An error occurred');
      }

      return data;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'An error occurred');
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request('/auth/me');
  }

  // Lesson Plan endpoints
  async getLessonPlans(params?: {
    page?: number;
    limit?: number;
    subject?: string;
    grade?: string;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<LessonPlan>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    return this.request(`/lesson-plans?${searchParams.toString()}`);
  }

  async getLessonPlan(id: string): Promise<ApiResponse<LessonPlan>> {
    return this.request(`/lesson-plans/${id}`);
  }

  async createLessonPlan(lessonPlan: Omit<LessonPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<LessonPlan>> {
    return this.request('/lesson-plans', {
      method: 'POST',
      body: JSON.stringify(lessonPlan),
    });
  }

  async updateLessonPlan(id: string, lessonPlan: Partial<LessonPlan>): Promise<ApiResponse<LessonPlan>> {
    return this.request(`/lesson-plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(lessonPlan),
    });
  }

  async deleteLessonPlan(id: string): Promise<ApiResponse<null>> {
    return this.request(`/lesson-plans/${id}`, {
      method: 'DELETE',
    });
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
    return this.request(`/questions?${searchParams.toString()}`);
  }

  async getQuestion(id: string): Promise<ApiResponse<Question>> {
    return this.request(`/questions/${id}`);
  }

  async createQuestion(question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Question>> {
    return this.request('/questions', {
      method: 'POST',
      body: JSON.stringify(question),
    });
  }

  async updateQuestion(id: string, question: Partial<Question>): Promise<ApiResponse<Question>> {
    return this.request(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(question),
    });
  }

  async deleteQuestion(id: string): Promise<ApiResponse<null>> {
    return this.request(`/questions/${id}`, {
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
    return this.request('/dashboard/stats');
  }

  async getRecentActivities(): Promise<ApiResponse<Array<{
    id: string;
    type: string;
    title: string;
    user: string;
    time: string;
    status: string;
  }>>> {
    return this.request('/dashboard/activities');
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
