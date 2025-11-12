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

export interface StudentRequest {
  username: string;
  password: string;
  email: string;
}

