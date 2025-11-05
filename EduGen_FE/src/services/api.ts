import axios from 'axios';
import { API_BASE_URL } from '../constants/apiConstants';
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
      const finalUrl = config.baseURL 
        ? (config.url?.startsWith('/') ? `${config.baseURL}${config.url}` : `${config.baseURL}/${config.url}`)
        : config.url;
      console.log(`🟢 Request: ${config.method?.toUpperCase()} ${finalUrl}`);
    }

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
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
    }
    
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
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

      const refreshToken = useAuthStore.getState().refreshToken;
      
      if (!refreshToken) {
        // No refresh token available, logout
        useAuthStore.getState().clearAuth();
        window.location.href = '/client/login';
        return Promise.reject(error);
      }

      try {
        // Call refresh token endpoint
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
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
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        
        // Refresh failed, logout
        useAuthStore.getState().clearAuth();
        window.location.href = '/client/login';
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);





