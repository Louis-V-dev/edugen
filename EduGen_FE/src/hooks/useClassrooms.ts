import { useCallback, useState } from 'react';
import { classroomService } from '../services/classroomService';
import type {
  ClassroomAddStudentRequest,
  ClassEnrollmentResponse,
  ClassroomCreateRequest,
  ClassroomDetailResponse,
  ClassroomJoinRequest,
  ClassroomResponse,
  ClassroomSummaryResponse,
  ClassroomUpdateRequest,
} from '../types';

export const useTeacherClassrooms = () => {
  const [classrooms, setClassrooms] = useState<ClassroomResponse[]>([]);
  const [selectedClassroom, setSelectedClassroom] = useState<ClassroomDetailResponse | null>(null);
  const [enrollments, setEnrollments] = useState<ClassEnrollmentResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: unknown, fallback: string) => {
    console.error(fallback, err);
    const message = err instanceof Error ? err.message : fallback;
    setError(message);
  }, []);

  const fetchClassrooms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await classroomService.getTeacherClassrooms();
      setClassrooms(data ?? []);
    } catch (err) {
      handleError(err, 'Không thể tải danh sách lớp học');
      setClassrooms([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const fetchClassroomDetail = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await classroomService.getClassroomDetail(id);
      setSelectedClassroom(data);
      const enrollmentData = await classroomService.getEnrollments(id);
      setEnrollments(enrollmentData ?? []);
      return data;
    } catch (err) {
      handleError(err, 'Không thể tải chi tiết lớp học');
      setSelectedClassroom(null);
      setEnrollments([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const createClassroom = useCallback(async (payload: ClassroomCreateRequest) => {
    setLoading(true);
    setError(null);
    try {
      const data = await classroomService.create(payload);
      await fetchClassrooms();
      return data;
    } catch (err) {
      handleError(err, 'Không thể tạo lớp học');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClassrooms, handleError]);

  const updateClassroom = useCallback(async (id: string, payload: ClassroomUpdateRequest) => {
    setLoading(true);
    setError(null);
    try {
      const data = await classroomService.update(id, payload);
      await fetchClassrooms();
      return data;
    } catch (err) {
      handleError(err, 'Không thể cập nhật lớp học');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClassrooms, handleError]);

  const deleteClassroom = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await classroomService.remove(id);
      await fetchClassrooms();
    } catch (err) {
      handleError(err, 'Không thể xóa lớp học');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClassrooms, handleError]);

  const addStudent = useCallback(async (classroomId: string, payload: ClassroomAddStudentRequest) => {
    setLoading(true);
    setError(null);
    try {
      const enrollment = await classroomService.addStudent(classroomId, payload);
      await fetchClassroomDetail(classroomId);
      return enrollment;
    } catch (err) {
      handleError(err, 'Không thể thêm học sinh vào lớp');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClassroomDetail, handleError]);

  const removeStudent = useCallback(async (classroomId: string, studentId: string) => {
    setLoading(true);
    setError(null);
    try {
      await classroomService.removeStudent(classroomId, studentId);
      await fetchClassroomDetail(classroomId);
    } catch (err) {
      handleError(err, 'Không thể xóa học sinh khỏi lớp');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchClassroomDetail, handleError]);

  const clearError = useCallback(() => setError(null), []);

  return {
    classrooms,
    selectedClassroom,
    enrollments,
    loading,
    error,
    fetchClassrooms,
    fetchClassroomDetail,
    createClassroom,
    updateClassroom,
    deleteClassroom,
    addStudent,
    removeStudent,
    clearError,
  };
};

export const useStudentClassrooms = () => {
  const [joinedClassrooms, setJoinedClassrooms] = useState<ClassroomResponse[]>([]);
  const [searchResults, setSearchResults] = useState<ClassroomSummaryResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: unknown, fallback: string) => {
    console.error(fallback, err);
    const message = err instanceof Error ? err.message : fallback;
    setError(message);
  }, []);

  const fetchJoined = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await classroomService.getStudentClassrooms();
      setJoinedClassrooms(data ?? []);
    } catch (err) {
      handleError(err, 'Không thể tải lớp học đã tham gia');
      setJoinedClassrooms([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const search = useCallback(async (keyword: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await classroomService.search(keyword);
      setSearchResults(data ?? []);
    } catch (err) {
      handleError(err, 'Không thể tìm kiếm lớp học');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const join = useCallback(async (classroomId: string, payload: ClassroomJoinRequest) => {
    setLoading(true);
    setError(null);
    try {
      await classroomService.join(classroomId, payload);
      await fetchJoined();
    } catch (err) {
      handleError(err, 'Không thể tham gia lớp học');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchJoined, handleError]);

  const clearError = useCallback(() => setError(null), []);

  return {
    joinedClassrooms,
    searchResults,
    loading,
    error,
    fetchJoined,
    search,
    join,
    clearError,
  };
};

