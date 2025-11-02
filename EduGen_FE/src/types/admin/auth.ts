// Auth types based on BE structure
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: string; // ADMIN, TEACHER, STUDENT
}

export interface RegisterUserRequest {
  username: string;
  password: string;
  email: string;
  roleName?: string; // Optional, defaults to STUDENT
}

export interface RegisterUserResponse {
  id: string;
  username: string;
  email: string;
  roleName: string;
  deleted: boolean;
}

export interface LogoutRequest {
  // Can be empty if logout doesn't need body
  token?: string;
}

