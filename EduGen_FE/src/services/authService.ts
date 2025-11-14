import { API_BASE_URL } from '../constants/apiConstants';
import { AUTH_BASE_PATH, LOGIN, REGISTER, LOGOUT } from '../constants/authConstant';
import type {
  LoginRequest,
  LoginResponse,
  RegisterUserRequest,
  RegisterUserResponse,
  LogoutRequest,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordWithOtpRequest,
  VerifyOtpRequest,
} from '../types/admin/auth';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}${AUTH_BASE_PATH}`;

export const authService = {
  login: async (data: LoginRequest) => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>(`${API_BASE}/${LOGIN}`, data);
    return response;
  },
  
  registerUser: async (data: RegisterUserRequest) => {
    const response = await apiClient.post<ApiResponse<RegisterUserResponse>>(`${API_BASE}/${REGISTER}`, data);
    return response;
  },

  logout: async (data: LogoutRequest) => {
    const response = await apiClient.post<ApiResponse<string>>(`${API_BASE}/${LOGOUT}`, data);
    return response;
  },

  forgotPassword: async (data: ForgotPasswordRequest) => {
    const response = await apiClient.post<ApiResponse<ForgotPasswordResponse>>(`${API_BASE}/forgot-password`, data);
    return response;
  },

  resetPassword: async (data: ResetPasswordRequest) => {
    const response = await apiClient.post<ApiResponse<string>>(`${API_BASE}/reset-password`, data);
    return response;
  },

  verifyOtp: async (data: VerifyOtpRequest) => {
    const response = await apiClient.post<ApiResponse<string>>(`${API_BASE}/verify-otp`, data);
    return response;
  },

  resetPasswordWithOtp: async (data: ResetPasswordWithOtpRequest) => {
    const response = await apiClient.post<ApiResponse<string>>(`${API_BASE}/reset-password-with-otp`, data);
    return response;
  },
};

