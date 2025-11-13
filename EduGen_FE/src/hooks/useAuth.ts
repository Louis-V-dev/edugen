import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { notify } from '../components/common/Toast';
import { AxiosError } from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import type { LoginRequest, RegisterUserRequest, LogoutRequest } from '../types/admin/auth';
import { API_BASE_URL } from '../constants/apiConstants';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || API_BASE_URL.replace('/api', '');
const GOOGLE_AUTH_URL = `${BACKEND_URL}/oauth2/authorization/google`;

interface UseAuthOptions {
  type?: 'admin' | 'client'; 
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
        // Extract token from response
        const { token, refreshToken, role } = response.data.data;
        console.log('Tokens received:', { token, refreshToken, role });
        
        // Kiểm tra role nếu đăng nhập vào admin
        if (type === 'admin' && role === 'STUDENT') {
          notify.error('Học sinh không được phép truy cập trang admin');
          setIsLoading(false);
          return;
        }
        
        notify.success(response?.data.message || 'Đăng nhập thành công');
        
        // Save to Zustand store
        useAuthStore.getState().setAuth(
          token,
          refreshToken || null,
          {
            username: data.username,
            role: role || 'STUDENT',
          }
        );
        
        // Redirect based on type
        if (type === 'admin') {
          navigate('/admin');
        } else {
          // Redirect về trang chủ cho client
          navigate('/');
        }
      } else {
        console.log('Login failed:', response?.data.message);
        notify.error(response?.data.message || 'Đăng nhập thất bại');
      }
    } catch (error: any) {
 
      let errorMessage = 'Đăng nhập thất bại';
      
      if (error.response && error.response.data) {
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      notify.error(errorMessage);
      throw error; 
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

        // Extract token from response (register returns token + refreshToken + role)
        const { token, refreshToken, role } = response.data.data;
        console.log('Register response received:', { token, refreshToken, role });
        
        // Save to Zustand store
        useAuthStore.getState().setAuth(
          token,
          refreshToken || null,
          {
            username: data.username,
            email: data.email,
            role: role || 'STUDENT',
          }
        );
        
        // Auto-login after registration - redirect based on type
        if (type === 'admin') {
          navigate('/admin');
        } else {
          // Redirect về trang chủ cho client
          navigate('/');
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
      // Get token from store
      const token = useAuthStore.getState().token;
      
      // Call logout API if token exists
      if (token) {
        try {
          const logoutData: LogoutRequest = { token };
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
      // Clear auth from Zustand store
      useAuthStore.getState().clearAuth();
      setIsLoading(false);
      
      // Redirect based on type
      if (type === 'client') {
        // Redirect về trang chủ cho client
        navigate('/');
      } else {
        // Redirect về trang login cho admin
        navigate('/admin/login');
      }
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
