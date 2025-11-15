export interface AttemptsRequest {
  userId: number;
  examId: number;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  status?: string;
}

export interface AttemptsResponse {
  id: number;
  userId: number;
  examId: number;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  status?: string;
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  // Extended fields
  userName?: string;
  userEmail?: string;
  examName?: string;
  examTotalPoints?: number;
}

export type AttemptStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

