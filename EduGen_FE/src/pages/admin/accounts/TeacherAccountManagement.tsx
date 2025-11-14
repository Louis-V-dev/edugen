import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, User, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { useTeachers, useAccounts } from '../../../hooks/useAccounts';
import type { AccountRequest, AccountUpdateRequest, AccountResponse } from '../../../types/account';
import { notify } from '../../../components/common/Toast';

interface TeacherForm {
  username: string;
  password: string;
  email: string;
}

export const TeacherAccountManagement = () => {
  const {
    teachers,
    isLoading,
    error,
    fetchTeachers,
    clearError,
  } = useTeachers();

  const { createAccount, updateAccount, deleteAccount } = useAccounts();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingTeacher, setEditingTeacher] = useState<AccountResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<TeacherForm>({
    username: '',
    password: '',
    email: '',
  });

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingTeacher(null);
    setFormData({ username: '', password: '', email: '' });
    setIsFormOpen(true);
  };

  const handleEdit = (teacher: AccountResponse) => {
    setFormMode('edit');
    setEditingTeacher(teacher);
    setFormData({
      username: teacher.username,
      password: '',
      email: teacher.email,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    const teacherToDelete = teachers.find(t => t.id === id);
    const teacherName = teacherToDelete?.username || 'tài khoản này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${teacherName}"?`)) {
      try {
        await deleteAccount(id);
        notify.success('Xóa tài khoản thành công!', { autoClose: 2000 });
        await fetchTeachers();
      } catch (err) {
        console.error('Error deleting teacher:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa tài khoản';
        notify.error(errorMessage);
      }
    }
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

    // Chỉ bắt buộc mật khẩu khi tạo mới
    if (formMode === 'create' && !formData.password.trim()) {
      notify.error('Vui lòng nhập mật khẩu');
      return;
    }

    // Chỉ validate độ dài mật khẩu nếu có nhập
    if (formData.password.trim() && formData.password.length < 6) {
      notify.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setSubmitting(true);
    try {
      if (formMode === 'create') {
        const request: AccountRequest = {
          username: formData.username.trim(),
          password: formData.password,
          email: formData.email.trim(),
          roleName: 'TEACHER',
        };
        const success = await createAccount(request);
        if (success) {
          notify.success('Tạo tài khoản giáo viên thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingTeacher(null);
          setFormData({ username: '', password: '', email: '' });
          await fetchTeachers();
        }
      } else if (editingTeacher) {
        const request: AccountUpdateRequest = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          roleName: 'TEACHER',
        };
        // Chỉ thêm password nếu có nhập
        if (formData.password.trim()) {
          request.password = formData.password.trim();
        }
        await updateAccount(editingTeacher.id, request);
        notify.success('Cập nhật tài khoản thành công!', { autoClose: 2000 });
        setIsFormOpen(false);
        setEditingTeacher(null);
        setFormData({ username: '', password: '', email: '' });
        await fetchTeachers();
      }
    } catch (err) {
      console.error('Error submitting teacher:', err);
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý tài khoản giáo viên</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý danh sách tài khoản giáo viên trong hệ thống
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchTeachers}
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
            Thêm giáo viên
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
          <Button
            variant="ghost"
            onClick={clearError}
            className="mt-2 text-sm"
          >
            Đóng
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng giáo viên</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{teachers.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {teachers.filter(t => !t.deleted).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đã xóa</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {teachers.filter(t => t.deleted).length}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : teachers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium mb-2">Chưa có giáo viên nào</p>
            <p className="text-sm">Sử dụng "Tạo tài khoản" để thêm giáo viên mới</p>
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
                {teachers
                  .filter(t => !t.deleted)
                  .map((teacher, index) => (
                    <tr key={teacher.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {teacher.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {teacher.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Hoạt động
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(teacher)}
                            className="text-blue-600 hover:text-blue-700"
                            title="Chỉnh sửa"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(teacher.id)}
                            className="text-red-600 hover:text-red-700"
                            title="Xóa"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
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
                    {formMode === 'create' ? 'Thêm giáo viên mới' : 'Chỉnh sửa giáo viên'}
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
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo giáo viên' : 'Cập nhật'}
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

