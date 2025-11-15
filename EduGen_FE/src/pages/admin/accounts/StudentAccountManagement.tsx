import { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, X, User, RotateCcw, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useStudents } from '../../../hooks/useAccounts';
import type { AccountResponse, AccountRequest, AccountUpdateRequest, StudentRequest } from '../../../types/account';
import { notify } from '../../../components/common/Toast';
import { useAccounts } from '../../../hooks/useAccounts';
import { classroomService } from '../../../services/classroomService';
import { useTeacherClassrooms } from '../../../hooks/useClassrooms';
import { useAuthStore } from '../../../store/useAuthStore';
import type { ClassroomResponse, ClassEnrollmentResponse } from '../../../types/classroom';

interface StudentForm {
  username: string;
  password: string;
  email: string;
}

export const StudentAccountManagement = () => {
  const {
    students,
    isLoading,
    error,
    fetchStudents,
    createStudent,
    clearError,
  } = useStudents();

  const { updateAccount, deleteAccount, restoreAccount } = useAccounts();
  const { classrooms: teacherClassrooms, fetchClassrooms: fetchTeacherClassrooms, loading: loadingTeacherClassrooms } = useTeacherClassrooms();
  const userRole = useAuthStore((state) => state.user?.role);
  const isAdmin = userRole === 'ADMIN';
  const isTeacher = userRole === 'TEACHER';

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingStudent, setEditingStudent] = useState<AccountResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showDeletedOnly, setShowDeletedOnly] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [studentClassrooms, setStudentClassrooms] = useState<Record<string, ClassroomResponse[]>>({});
  const [loadingClassrooms, setLoadingClassrooms] = useState<Record<string, boolean>>({});
  const [teacherStudentIds, setTeacherStudentIds] = useState<Set<string>>(new Set());
  const [loadingTeacherStudents, setLoadingTeacherStudents] = useState(false);
  const [formData, setFormData] = useState<StudentForm>({
    username: '',
    password: '',
    email: '',
  });

  useEffect(() => {
    fetchStudents();
    if (isTeacher) {
      fetchTeacherClassrooms();
    }
  }, [fetchStudents, fetchTeacherClassrooms, isTeacher]);

  // Fetch students from teacher's classrooms
  useEffect(() => {
    const fetchTeacherStudents = async () => {
      if (!isTeacher) {
        setTeacherStudentIds(new Set());
        return;
      }

      // Đợi cho đến khi classrooms được load xong
      if (loadingTeacherClassrooms) {
        console.log('Classrooms are still loading, waiting...');
        return;
      }

      if (teacherClassrooms.length === 0) {
        // Nếu không có classrooms, set empty set
        console.log('Teacher has no classrooms');
        setTeacherStudentIds(new Set());
        return;
      }

      setLoadingTeacherStudents(true);
      try {
        const studentIdSet = new Set<string>();
        
        console.log(`Fetching students from ${teacherClassrooms.length} classrooms...`);
        
        // Lấy tất cả học sinh từ các lớp của giáo viên
        for (const classroom of teacherClassrooms) {
          try {
            console.log(`Fetching enrollments for classroom ${classroom.id} (${classroom.name})...`);
            const enrollments = await classroomService.getEnrollments(classroom.id);
            console.log(`Found ${enrollments.length} enrollments in classroom ${classroom.name}`);
            enrollments.forEach((enrollment: ClassEnrollmentResponse) => {
              // Chuyển studentId sang string để so sánh với student.id (cũng là string)
              studentIdSet.add(String(enrollment.studentId));
            });
          } catch (err) {
            console.error(`Error fetching enrollments for classroom ${classroom.id}:`, err);
          }
        }
        
        console.log(`Total unique students found: ${studentIdSet.size}`, Array.from(studentIdSet));
        setTeacherStudentIds(studentIdSet);
      } catch (err) {
        console.error('Error fetching teacher students:', err);
        setTeacherStudentIds(new Set());
      } finally {
        setLoadingTeacherStudents(false);
      }
    };

    if (isTeacher) {
      fetchTeacherStudents();
    }
  }, [isTeacher, teacherClassrooms, loadingTeacherClassrooms]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingStudent(null);
    setFormData({ username: '', password: '', email: '' });
    setIsFormOpen(true);
  };

  const handleEdit = (student: AccountResponse) => {
    setFormMode('edit');
    setEditingStudent(student);
    setFormData({
      username: student.username,
      password: '',
      email: student.email,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    const studentToDelete = students.find(s => s.id === id);
    const studentName = studentToDelete?.username || 'tài khoản này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${studentName}"?`)) {
      try {
        await deleteAccount(id);
        notify.success('Xóa tài khoản thành công!', { autoClose: 2000 });
        await fetchStudents();
      } catch (err) {
        console.error('Error deleting student:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa tài khoản';
        notify.error(errorMessage);
      }
    }
  };

  const handleRestore = async (id: string) => {
    const studentToRestore = students.find(s => s.id === id);
    const studentName = studentToRestore?.username || 'tài khoản này';
    
    if (window.confirm(`Bạn có chắc chắn muốn khôi phục tài khoản "${studentName}"?`)) {
      try {
        await restoreAccount(id);
        notify.success('Khôi phục tài khoản thành công!', { autoClose: 2000 });
        await fetchStudents();
      } catch (err) {
        console.error('Error restoring student:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể khôi phục tài khoản';
        notify.error(errorMessage);
      }
    }
  };

  // Filter students based on showDeletedOnly, search keyword, and teacher's classrooms
  const filteredStudents = useMemo(() => {
    console.log('Filtering students...', {
      totalStudents: students.length,
      isTeacher,
      teacherStudentIdsSize: teacherStudentIds.size,
      showDeletedOnly,
      searchKeyword
    });

    let filtered = students.filter(student => 
      showDeletedOnly ? student.deleted : !student.deleted
    );

    // Nếu là teacher, chỉ hiển thị học sinh trong các lớp của giáo viên
    if (isTeacher && !showDeletedOnly) {
      const beforeFilter = filtered.length;
      filtered = filtered.filter(student => {
        const isInSet = teacherStudentIds.has(student.id);
        if (!isInSet) {
          console.log(`Student ${student.id} (${student.username}) not in teacher's classrooms`);
        }
        return isInSet;
      });
      console.log(`After teacher filter: ${beforeFilter} -> ${filtered.length}`);
    }

    // Filter by search keyword (username or email)
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.username.toLowerCase().includes(keyword) ||
          student.email.toLowerCase().includes(keyword)
      );
    }

    console.log('Final filtered students:', filtered.length);
    return filtered;
  }, [students, showDeletedOnly, searchKeyword, isTeacher, teacherStudentIds]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredStudents.length / pageSize);
  const paginatedStudents = useMemo(() => {
    const startIndex = currentPage * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredStudents.slice(startIndex, endIndex);
  }, [filteredStudents, currentPage, pageSize]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [showDeletedOnly, searchKeyword]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0);
  };

  // Fetch classrooms for each student in current page
  useEffect(() => {
    const fetchClassroomsForStudents = async () => {
      const newStudentClassrooms: Record<string, ClassroomResponse[]> = {};
      const newLoadingClassrooms: Record<string, boolean> = {};

      for (const student of paginatedStudents) {
        if (!student.deleted) {
          newLoadingClassrooms[student.id] = true;
          try {
            const classrooms = await classroomService.getClassroomsByStudentId(Number(student.id));
            newStudentClassrooms[student.id] = classrooms;
          } catch (err) {
            console.error(`Error fetching classrooms for student ${student.id}:`, err);
            newStudentClassrooms[student.id] = [];
          } finally {
            newLoadingClassrooms[student.id] = false;
          }
        }
      }

      setStudentClassrooms((prev) => ({ ...prev, ...newStudentClassrooms }));
      setLoadingClassrooms((prev) => ({ ...prev, ...newLoadingClassrooms }));
    };

    if (paginatedStudents.length > 0) {
      fetchClassroomsForStudents();
    }
  }, [paginatedStudents]);

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim()) {
      notify.error('Vui lòng nhập tên đăng nhập');
      return;
    }

    if (!formData.email.trim()) {
      notify.error('Vui lòng nhập email');
      return;
    }

    // Chỉ bắt buộc và validate mật khẩu khi tạo mới
    if (formMode === 'create') {
      if (!formData.password.trim()) {
        notify.error('Vui lòng nhập mật khẩu');
        return;
      }
      if (formData.password.length < 6) {
        notify.error('Mật khẩu phải có ít nhất 6 ký tự');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (formMode === 'create') {
        const request: StudentRequest = {
          username: formData.username.trim(),
          password: formData.password,
          email: formData.email.trim(),
        };
        await createStudent(request);
        notify.success('Tạo tài khoản học sinh thành công!', { autoClose: 2000 });
        setIsFormOpen(false);
        setEditingStudent(null);
        setFormData({ username: '', password: '', email: '' });
      } else if (editingStudent) {
        const request: AccountUpdateRequest = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          roleName: 'STUDENT',
        };
        // Admin không được phép đổi mật khẩu của học sinh
        await updateAccount(editingStudent.id, request);
        notify.success('Cập nhật tài khoản thành công!', { autoClose: 2000 });
        setIsFormOpen(false);
        setEditingStudent(null);
        setFormData({ username: '', password: '', email: '' });
        await fetchStudents();
      }
    } catch (err) {
      console.error('Error submitting student:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra';
      notify.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý tài khoản học sinh</h1>
          <p className="mt-2 text-sm text-gray-600">
            {isTeacher 
              ? 'Quản lý danh sách học sinh trong các lớp học của bạn'
              : 'Quản lý danh sách tài khoản học sinh trong hệ thống'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchStudents}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            onClick={handleCreate}
            className="flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Thêm học sinh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng học sinh</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {loadingTeacherStudents ? '...' : filteredStudents.length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {loadingTeacherStudents ? '...' : filteredStudents.filter(s => !s.deleted).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đã xóa</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {loadingTeacherStudents ? '...' : filteredStudents.filter(s => s.deleted).length}
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Tìm kiếm theo tên đăng nhập hoặc email..."
            value={searchKeyword}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showDeletedOnly}
              onChange={(e) => setShowDeletedOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Chỉ hiển thị học sinh đã xóa</span>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : paginatedStudents.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium mb-2">
              {showDeletedOnly ? 'Không có học sinh nào đã xóa' : 'Chưa có học sinh nào'}
            </p>
            <p className="text-sm">
              {showDeletedOnly 
                ? 'Tất cả học sinh đang hoạt động.' 
                : 'Hãy tạo tài khoản học sinh mới để bắt đầu'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    STT
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên đăng nhập
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lớp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedStudents.map((student, index) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {currentPage * pageSize + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {student.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {loadingClassrooms[student.id] ? (
                          <span className="text-gray-400">Đang tải...</span>
                        ) : studentClassrooms[student.id] && studentClassrooms[student.id].length > 0 ? (
                          <span className="text-blue-600 font-medium">
                            {studentClassrooms[student.id].map(c => c.name).join(', ')}
                          </span>
                        ) : (
                          <span className="text-gray-400">Chưa có lớp</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {student.deleted ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                            Đã xóa
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Hoạt động
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {student.deleted ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRestore(student.id)}
                              className="text-green-600 hover:text-green-700"
                              title="Khôi phục"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(student)}
                                className="text-blue-600 hover:text-blue-700"
                                title="Chỉnh sửa"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(student.id)}
                                className="text-red-600 hover:text-red-700"
                                title="Xóa"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && filteredStudents.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">
                Hiển thị {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, filteredStudents.length)} trong tổng số {filteredStudents.length} học sinh
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Số dòng mỗi trang:</span>
                <select
                  value={pageSize}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Trước
              </Button>

              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i;
                  } else if (currentPage < 2) {
                    pageNum = i;
                  } else if (currentPage > totalPages - 3) {
                    pageNum = totalPages - 5 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "primary" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(pageNum)}
                      className="min-w-[2.5rem]"
                    >
                      {pageNum + 1}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="flex items-center gap-1"
              >
                Sau
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsFormOpen(false)} />

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {formMode === 'create' ? 'Thêm học sinh mới' : 'Chỉnh sửa học sinh'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="px-6 py-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên đăng nhập <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                      autoFocus
                      disabled={formMode === 'edit'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  {formMode === 'create' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mật khẩu <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                        minLength={6}
                      />
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsFormOpen(false)}
                    disabled={submitting}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2"
                  >
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo học sinh' : 'Cập nhật'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

