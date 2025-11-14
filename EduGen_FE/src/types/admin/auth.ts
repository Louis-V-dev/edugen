// Auth types based on BE structure
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  role: string; // ADMIN, TEACHER, STUDENT
}

export interface RegisterUserRequest {
  username: string;
  password: string;
  email: string;
  roleName?: string; // Optional, defaults to STUDENT
}

export interface RegisterUserResponse {
  token: string;
  refreshToken: string;
  role: string; // ADMIN, TEACHER, STUDENT
}

export interface LogoutRequest {
  // Can be empty if logout doesn't need body
  token?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ResetPasswordWithOtpRequest {
  email: string;
  newPassword: string;
}

export interface ForgotPasswordResponse {
  message: string;
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

