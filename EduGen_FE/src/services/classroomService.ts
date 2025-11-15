import { API_BASE_URL } from '../constants/apiConstants';
import {
  CLASSROOMS,
  JOIN,
  SEARCH,
  STUDENT,
  STUDENTS,
  TEACHER,
  ENROLLMENTS,
  ERROR_REQUEST_FAILED,
} from '../constants/classroomConstant';
import type {
  ApiResponse,
  ClassroomAddStudentRequest,
  ClassroomCreateRequest,
  ClassroomDetailResponse,
  ClassroomJoinRequest,
  ClassroomResponse,
  ClassroomSummaryResponse,
  ClassroomUpdateRequest,
  ClassEnrollmentResponse,
} from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${CLASSROOMS}`;

const ensureSuccess = <T>(response: ApiResponse<T>): T => {
  if (!response?.success) {
    throw new Error(response?.message || ERROR_REQUEST_FAILED);
  }
  return response.data as T;
};

export const classroomService = {
  create: async (payload: ClassroomCreateRequest): Promise<ClassroomResponse> => {
    const { data, status, statusText } = await apiClient.post<ApiResponse<ClassroomResponse>>(API_BASE, payload);
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomResponse>(data);
  },

  update: async (id: number, payload: ClassroomUpdateRequest): Promise<ClassroomResponse> => {
    const { data, status, statusText } = await apiClient.put<ApiResponse<ClassroomResponse>>(`${API_BASE}/${id}`, payload);
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomResponse>(data);
  },

  remove: async (id: number): Promise<void> => {
    const { data, status, statusText } = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    ensureSuccess<void>(data);
  },

  getTeacherClassrooms: async (): Promise<ClassroomResponse[]> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassroomResponse[]>>(
      `${API_BASE}/${TEACHER}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomResponse[]>(data) ?? [];
  },

  getClassroomDetail: async (id: number): Promise<ClassroomDetailResponse> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassroomDetailResponse>>(
      `${API_BASE}/${id}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomDetailResponse>(data);
  },

  getEnrollments: async (id: number): Promise<ClassEnrollmentResponse[]> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassEnrollmentResponse[]>>(
      `${API_BASE}/${id}/${ENROLLMENTS}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassEnrollmentResponse[]>(data) ?? [];
  },

  search: async (keyword: string): Promise<ClassroomSummaryResponse[]> => {
    const params = new URLSearchParams();
    if (keyword.trim().length > 0) {
      params.append('name', keyword.trim());
    }
    const url = params.toString() ? `${API_BASE}/${SEARCH}?${params.toString()}` : `${API_BASE}/${SEARCH}`;
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassroomSummaryResponse[]>>(url);
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomSummaryResponse[]>(data) ?? [];
  },

  join: async (id: number, payload: ClassroomJoinRequest): Promise<void> => {
    const { data, status, statusText } = await apiClient.post<ApiResponse<void>>(
      `${API_BASE}/${id}/${JOIN}`,
      payload,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    ensureSuccess<void>(data);
  },

  getStudentClassrooms: async (): Promise<ClassroomResponse[]> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassroomResponse[]>>(
      `${API_BASE}/${STUDENT}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomResponse[]>(data) ?? [];
  },

  addStudent: async (classroomId: number, payload: ClassroomAddStudentRequest): Promise<ClassEnrollmentResponse> => {
    const { data, status, statusText } = await apiClient.post<ApiResponse<ClassEnrollmentResponse>>(
      `${API_BASE}/${classroomId}/${STUDENTS}`,
      payload,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassEnrollmentResponse>(data);
  },

  removeStudent: async (classroomId: number, studentId: number): Promise<void> => {
    const { data, status, statusText } = await apiClient.delete<ApiResponse<void>>(
      `${API_BASE}/${classroomId}/${STUDENTS}/${studentId}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    ensureSuccess<void>(data);
  },

  getClassroomsByStudentId: async (studentId: number): Promise<ClassroomResponse[]> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassroomResponse[]>>(
      `${API_BASE}/${STUDENT}/${studentId}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomResponse[]>(data) ?? [];
  },

  getClassroomsByTeacherId: async (teacherId: number): Promise<ClassroomResponse[]> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassroomResponse[]>>(
      `${API_BASE}/teachers/${teacherId}`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassroomResponse[]>(data) ?? [];
  },

  getEnrollmentsForStudent: async (id: number): Promise<ClassEnrollmentResponse[]> => {
    const { data, status, statusText } = await apiClient.get<ApiResponse<ClassEnrollmentResponse[]>>(
      `${API_BASE}/${id}/${ENROLLMENTS}/student`,
    );
    if (status >= 400) {
      throw new Error(data?.message || `HTTP ${status}: ${statusText}`);
    }
    return ensureSuccess<ClassEnrollmentResponse[]>(data) ?? [];
  },
};

