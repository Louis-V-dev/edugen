import axios from 'axios';
import { API_BASE_URL } from '../constants/apiConstants';
import { AUTH_BASE_PATH, REFRESH } from '../constants/authConstant';
import { useAuthStore } from '../store/useAuthStore';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true,
  validateStatus: (status) => status < 500 // Không throw error cho 4xx, chỉ throw cho 5xx
});

// Request interceptor: Add access token to headers
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().getToken();

    // Log URL để debug (chỉ trong development mode)
    if (import.meta.env.DEV) {
      let finalUrl: string | undefined = config.url;
      if (config.baseURL) {
        if (config.url?.startsWith('http')) {
          finalUrl = config.url;
        } else if (config.url?.startsWith('/')) {
          finalUrl = `${config.baseURL}${config.url}`;
        } else {
          finalUrl = `${config.baseURL}/${config.url}`;
        }
      }
      console.log(`🟢 Request: ${config.method?.toUpperCase()} ${finalUrl}`);
      if (token) {
        console.log(`🔑 Token present: ${token.substring(0, 20)}...`);
        console.log(`🔑 Full token: ${token}`);
      } else {
        console.warn(`⚠️ No token found in store`);
        console.warn(`⚠️ Auth store state:`, useAuthStore.getState());
      }
      
      // Log headers that will be sent
      console.log(`📤 Request headers:`, {
        Authorization: config.headers?.Authorization ? 'Bearer ***' : 'NOT SET',
        'Content-Type': config.headers?.['Content-Type'],
      });
    }

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      // Nếu không có token, có thể user chưa đăng nhập
      if (import.meta.env.DEV) {
        console.warn('⚠️ Request sent without token - user may need to login');
      }
    }

    return config;
  },
  (error) => {
    if (import.meta.env.DEV) {
      console.error("❌ Lỗi trong request interceptor:", error);
    }
    return Promise.reject(error);
  }
);

// Response interceptor: Auto-refresh token on 401
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Suppress 404 console errors for settings endpoints (expected when settings don't exist)
    // These errors are handled gracefully by the calling code
    if (error.response?.status === 404 && error.config?.url?.includes('/settings/section/')) {
      // Silently reject - the service will handle it
      return Promise.reject(error);
    }
    
    // Log other errors in dev mode
    if (import.meta.env.DEV && error.response) {
      console.error(`❌ API Error: ${error.response.status} ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
      if (error.response.status === 403) {
        const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Unknown error';
        console.error(`🚫 Forbidden (403) - ${errorMessage}`);
        console.error(`Full response:`, error.response.data);
        console.error(`Request headers:`, error.config?.headers);
      }
    }
    
    const originalRequest = error.config;

    // Helper function to check if error is due to expired/invalid token
    const isTokenExpiredError = (errorMessage: string): boolean => {
      const lowerMessage = errorMessage.toLowerCase();
      return (
        lowerMessage.includes('token') ||
        lowerMessage.includes('expired') ||
        lowerMessage.includes('invalid') ||
        lowerMessage.includes('jwt expired') ||
        lowerMessage.includes('jwt')
      );
    };

    // Helper function to clear auth and redirect to login
    const clearAuthAndRedirect = () => {
      useAuthStore.getState().clearAuth();
      // Redirect to admin login if in admin area
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      } else {
        window.location.href = '/client/login';
      }
    };

    // Handle 403 Forbidden - redirect to login if token is invalid
    if (error.response?.status === 403) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || '';
      // Nếu là lỗi do token không hợp lệ hoặc hết hạn, redirect về login
      if (isTokenExpiredError(errorMessage)) {
        clearAuthAndRedirect();
        return Promise.reject(error);
      }
      // Nếu là lỗi do thiếu quyền, chỉ reject (không redirect)
      return Promise.reject(error);
    }

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || '';
      const refreshToken = useAuthStore.getState().refreshToken;
      
      // Kiểm tra nếu token đã expired hoặc invalid, clear auth ngay lập tức
      if (isTokenExpiredError(errorMessage)) {
        clearAuthAndRedirect();
        return Promise.reject(error);
      }

      // Nếu không có refresh token, clear auth ngay (không thể refresh)
      if (!refreshToken) {
        clearAuthAndRedirect();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Wait for the ongoing refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return apiClient(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call refresh token endpoint
        const response = await axios.post(`${API_BASE_URL}${AUTH_BASE_PATH}/${REFRESH}`, {
          token: refreshToken
        });

        if (response.data?.success && response.data.data) {
          const { token: newAccessToken, refreshToken: newRefreshToken } = response.data.data;
          
          // Save new tokens to store
          const currentUser = useAuthStore.getState().user;
          if (currentUser) {
            useAuthStore.getState().setAuth(newAccessToken, newRefreshToken, currentUser);
          } else {
            useAuthStore.getState().setToken(newAccessToken);
          }
          
          // Update authorization header
          apiClient.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
          originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;
          
          processQueue(null, newAccessToken);
          isRefreshing = false;
          
          // Retry original request with new token
          return apiClient(originalRequest);
        } else {
          throw new Error('Token refresh failed');
        }
      } catch (refreshError: any) {
        processQueue(refreshError, null);
        isRefreshing = false;
        
        // Refresh failed, logout
        clearAuthAndRedirect();
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);





