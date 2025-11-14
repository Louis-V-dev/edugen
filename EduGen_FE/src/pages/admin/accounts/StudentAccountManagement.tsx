import { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, X, User, RotateCcw, Search } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useStudents } from '../../../hooks/useAccounts';
import type { AccountResponse, AccountRequest, AccountUpdateRequest, StudentRequest } from '../../../types/account';
import { notify } from '../../../components/common/Toast';
import { useAccounts } from '../../../hooks/useAccounts';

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

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingStudent, setEditingStudent] = useState<AccountResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showDeletedOnly, setShowDeletedOnly] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [formData, setFormData] = useState<StudentForm>({
    username: '',
    password: '',
    email: '',
  });

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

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

  // Filter students based on showDeletedOnly and search keyword
  const filteredStudents = useMemo(() => {
    let filtered = students.filter(student => 
      showDeletedOnly ? student.deleted : !student.deleted
    );

    // Filter by search keyword (username or email)
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.username.toLowerCase().includes(keyword) ||
          student.email.toLowerCase().includes(keyword)
      );
    }

    return filtered;
  }, [students, showDeletedOnly, searchKeyword]);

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

    if (formMode === 'create' && !formData.password.trim()) {
      notify.error('Vui lòng nhập mật khẩu');
      return;
    }

    if (formData.password.trim() && formData.password.length < 6) {
      notify.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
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
        // Chỉ thêm password nếu có nhập
        if (formData.password.trim()) {
          request.password = formData.password.trim();
        }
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
            Quản lý danh sách tài khoản học sinh trong hệ thống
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
          <div className="text-2xl font-bold text-gray-900 mt-1">{students.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {students.filter(s => !s.deleted).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đã xóa</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {students.filter(s => s.deleted).length}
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
        ) : filteredStudents.length === 0 ? (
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
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student, index) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {student.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student.email}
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mật khẩu {formMode === 'create' ? <span className="text-red-500">*</span> : '(để trống nếu không đổi)'}
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required={formMode === 'create'}
                      minLength={formData.password ? 6 : undefined}
                    />
                  </div>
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

