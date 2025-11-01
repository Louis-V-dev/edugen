import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store';
import { useCallback } from 'react';
import { loginStart, loginSuccess, loginFailure, logout, clearError } from '../store/slices/authSlice';
import { apiClient } from '../services/api';
import { useAppSelector } from './useTypedSelector';
import type { AuthState } from '../types';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const authState = useAppSelector((state) => state.auth) as AuthState;
  const { user, isAuthenticated, isLoading, error } = authState;

  const login = useCallback(async (username: string, password: string) => {
    dispatch(loginStart());
    try {
      const response = await apiClient.login(username, password);
      if (response.success && response.data?.token) {
        // Store token using access_token key
        localStorage.setItem('access_token', response.data.token);
        apiClient.setToken(response.data.token);
        
        // Backend doesn't return user in login response, so we create a basic user object
        // You may want to call getCurrentUser() endpoint if available
        const user = { username, id: '' }; // Basic user object
        dispatch(loginSuccess(user as any));
        return { success: true };
      } else {
        dispatch(loginFailure(response.message || 'Login failed'));
        return { success: false, error: response.message || 'Login failed' };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch(loginFailure(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const register = useCallback(async (userData: {
    name: string;
    email: string;
    password: string;
  }) => {
    dispatch(loginStart());
    try {
      const response = await apiClient.register(userData);
      if (response.success) {
        apiClient.setToken(response.data.token);
        dispatch(loginSuccess(response.data.user));
        return { success: true };
      } else {
        dispatch(loginFailure(response.error || 'Registration failed'));
        return { success: false, error: response.error };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      dispatch(loginFailure(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const logoutUser = useCallback(async () => {
    try {
      await apiClient.logout();
    } catch {
      // Ignore logout errors
    } finally {
      apiClient.setToken(null);
      dispatch(logout());
    }
  }, [dispatch]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout: logoutUser,
    clearError: clearAuthError,
  };
};
