import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { notify } from '../components/common/Toast';
import { AxiosError } from 'axios';
import { apiClient } from '../services/api';
import type { LoginRequest, RegisterUserRequest, LogoutRequest } from '../types/admin/auth';
import { API_BASE_URL } from '../constants/apiConstants';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || API_BASE_URL.replace('/api', '');
const GOOGLE_AUTH_URL = `${BACKEND_URL}/oauth2/authorization/google`;

interface UseAuthOptions {
  type?: 'admin' | 'client'; // Default: 'admin'
}

export function useAuth(options: UseAuthOptions = {}) {
  const { type = 'admin' } = options;
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const login = async (data: LoginRequest) => {
    setIsLoading(true);
    try {
      const response = await authService.login(data);
      
      if (response?.data.success === true && response.data.data) {
        notify.success(response?.data.message || 'Đăng nhập thành công');

        // Extract token from response
        const { token, role } = response.data.data;
        console.log('Tokens received:', { token, role });
        
        // Save token to localStorage
        localStorage.setItem('access_token', token);
        
        // Set token in axios headers
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Store role if available
        if (role) {
          localStorage.setItem('user_role', role);
        }
        
        // Redirect based on type
        if (type === 'admin') {
          navigate('/admin');
        } else {
          navigate('/client');
        }
      } else {
        console.log('Login failed:', response?.data.message);
        notify.error(response?.data.message || 'Đăng nhập thất bại');
      }
    } catch (error: any) {
      // Handle both AxiosError and direct error data from interceptor
      let errorMessage = 'Đăng nhập thất bại';
      
      if (error.response && error.response.data) {
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      notify.error(errorMessage);
      throw error; // Re-throw để component có thể xử lý
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async (data: RegisterUserRequest) => {
    setIsLoading(true);
    try {
      const response = await authService.registerUser(data);
      
      if (response?.data?.success === true && response.data.data) {
        notify.success(response?.data?.message || 'Đăng ký thành công');

        // Extract token from response (register returns token + role)
        const { token, role } = response.data.data;
        console.log('Register response received:', { token, role });
        
        // Save token to localStorage
        localStorage.setItem('access_token', token);
        
        // Set token in axios headers
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Store role if available
        if (role) {
          localStorage.setItem('user_role', role);
        }
        
        // Auto-login after registration - redirect based on type
        if (type === 'admin') {
          navigate('/admin');
        } else {
          navigate('/client');
        }
      } else {
        notify.error(response?.data?.message || 'Đăng ký thất bại');
      }
      return response;
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response && axiosError.response.data) {
        const errorData = axiosError.response.data as any;
        notify.error(errorData.message || 'Đăng ký tài khoản thất bại');
      } else {
        notify.error('Đăng ký tài khoản thất bại');
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      // Get user from localStorage to get userId if needed
      const userStr = localStorage.getItem('user');
      let userId: string | undefined;
      
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          userId = user.id;
        } catch {
          // Ignore parse errors
        }
      }
      
      if (userId) {
        // Call logout API if userId available
        try {
          const logoutData: LogoutRequest = { token: localStorage.getItem('access_token') || undefined };
          const response = await authService.logout(logoutData);
          if (response?.data?.success) {
            notify.success(response?.data?.message || 'Đăng xuất thành công');
          }
        } catch (apiError) {
          console.error('Logout API error:', apiError);
          // Continue with client-side logout even if API fails
        }
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with client-side logout even if there's an error
    } finally {
      // Clear tokens and user data
      delete apiClient.defaults.headers.common['Authorization'];
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      localStorage.removeItem('user_role');
      setIsLoading(false);
      
      // Redirect based on type
      const loginPath = type === 'client' ? '/client/login' : '/admin/login';
      navigate(loginPath);
    }
  };

  /**
   * Redirect user to Google OAuth2 login page
   * Note: OAuth callback is handled automatically by backend
   */
  const loginWithGoogle = () => {
    setIsLoading(true);
    // Save current location to redirect back after login
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
    
    // Redirect to backend Google OAuth2 endpoint
    window.location.href = GOOGLE_AUTH_URL;
  };

  return {
    login,
    registerUser,
    logout,
    loginWithGoogle,
    isLoading,
  };
}
