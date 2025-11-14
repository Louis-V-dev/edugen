export interface AccountResponse {
  id: string;
  username: string;
  email: string;
  roleName: string;
  deleted: boolean;
}

export interface AccountRequest {
  username: string;
  password: string;
  email: string;
  roleName: string;
}

export interface AccountUpdateRequest {
  username: string;
  password?: string; // Optional for update
  email: string;
  roleName: string;
}

export interface StudentRequest {
  username: string;
  password: string;
  email: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

