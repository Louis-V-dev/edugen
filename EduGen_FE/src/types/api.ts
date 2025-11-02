// API Response types - khớp với BE ApiResponse
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T | null;
  timestamp?: string; // ISO date string từ LocalDateTime
  errorCode?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchParams {
  query?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
