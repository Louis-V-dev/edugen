export interface UserWallet {
  walletId: number;
  userId: string;
  username: string;
  points: number;
  aiTokens: number;
}

export interface WalletTransaction {
  transactionId: number;
  userId: string;
  transactionType: 'EARN_POINTS' | 'EXCHANGE_POINTS' | 'USE_TOKEN' | 'GRANT_TOKENS' | 'PURCHASE_TOKENS';
  pointsChange: number;
  tokensChange: number;
  description?: string;
  createdAt: string;
}

export interface ExchangePointsRequest {
  points: number;
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}






