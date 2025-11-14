import { useCallback, useState } from 'react';
import { accountService } from '../services/accountService';
import type { AccountResponse, AccountRequest, AccountUpdateRequest, StudentRequest } from '../types/account';

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<AccountResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await accountService.getAllAccounts();
      setAccounts(data || []);
    } catch (err) {
      console.error('Error fetching accounts:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách tài khoản';
      setError(message);
      setAccounts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchAccount = useCallback(async (id: string): Promise<AccountResponse | null> => {
    try {
      const data = await accountService.getAccountById(id);
      return data;
    } catch (err) {
      console.error('Error fetching account:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải tài khoản';
      setError(message);
      return null;
    }
  }, []);

  const createAccount = useCallback(async (data: AccountRequest): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await accountService.createAccount(data);
      await fetchAccounts();
    } catch (err) {
      console.error('Error creating account:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo tài khoản';
      setError(message);
      // Throw error để component có thể catch và hiển thị
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchAccounts]);

  const updateAccount = useCallback(async (id: string, data: AccountUpdateRequest): Promise<AccountResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await accountService.updateAccount(id, data);
      await fetchAccounts();
      return updated;
    } catch (err) {
      console.error('Error updating account:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật tài khoản';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchAccounts]);

  const deleteAccount = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await accountService.deleteAccount(id);
      await fetchAccounts();
    } catch (err) {
      console.error('Error deleting account:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa tài khoản';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchAccounts]);

  const restoreAccount = useCallback(async (id: string): Promise<AccountResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await accountService.restoreAccount(id);
      await fetchAccounts();
      return restored;
    } catch (err) {
      console.error('Error restoring account:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục tài khoản';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchAccounts]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    accounts,
    isLoading,
    error,
    fetchAccounts,
    fetchAccount,
    createAccount,
    updateAccount,
    deleteAccount,
    restoreAccount,
    clearError,
  };
};

export const useTeachers = () => {
  const [teachers, setTeachers] = useState<AccountResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTeachers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await accountService.getAllTeachers();
      setTeachers(data || []);
    } catch (err) {
      console.error('Error fetching teachers:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách giáo viên';
      setError(message);
      setTeachers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    teachers,
    isLoading,
    error,
    fetchTeachers,
    clearError,
  };
};

export const useStudents = () => {
  const [students, setStudents] = useState<AccountResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await accountService.getAllStudents();
      setStudents(data || []);
    } catch (err) {
      console.error('Error fetching students:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách học sinh';
      setError(message);
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createStudent = useCallback(async (data: StudentRequest): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await accountService.createStudent(data);
      await fetchStudents();
    } catch (err) {
      console.error('Error creating student:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo tài khoản học sinh';
      setError(message);
      // Throw error để component có thể catch và hiển thị
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchStudents]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    students,
    isLoading,
    error,
    fetchStudents,
    createStudent,
    clearError,
  };
};

