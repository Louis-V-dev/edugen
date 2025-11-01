import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { apiClient } from '../../../services/api';
import type { LevelResponse } from '../../../types';

interface LevelForm {
  name: string;
}

export const LevelManagement = () => {
  const [levels, setLevels] = useState<LevelResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingLevel, setEditingLevel] = useState<LevelResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<LevelForm>({ name: '' });
  const [showDeletedOnly, setShowDeletedOnly] = useState(false);

  const fetchLevels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient.getLevels();
      setLevels(data || []);
    } catch (err) {
      console.error('Error fetching levels:', err);
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách mức độ');
      setLevels([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const handleCreate = () => {
    setFormMode('create');
    setEditingLevel(null);
    setFormData({ name: '' });
    setIsFormOpen(true);
  };

  const handleEdit = (level: LevelResponse) => {
    setFormMode('edit');
    setEditingLevel(level);
    setFormData({ name: level.name });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa mức độ này?')) {
      try {
        await apiClient.deleteLevel(id);
        await fetchLevels();
      } catch (err) {
        console.error('Error deleting level:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa mức độ');
      }
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await apiClient.restoreLevel(id);
      await fetchLevels();
    } catch (err) {
      console.error('Error restoring level:', err);
      alert(err instanceof Error ? err.message : 'Không thể khôi phục mức độ');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên mức độ');
      return;
    }

    setSubmitting(true);
    try {
      if (formMode === 'create') {
        await apiClient.createLevel({ name: formData.name.trim() });
      } else if (editingLevel) {
        await apiClient.updateLevel(editingLevel.id, { name: formData.name.trim() });
      }
      
      setIsFormOpen(false);
      setEditingLevel(null);
      setFormData({ name: '' });
      await fetchLevels();
    } catch (err) {
      console.error('Error submitting level:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý mức độ</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các mức độ câu hỏi (Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao)
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchLevels}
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
            Thêm mức độ
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
          <Button
            variant="ghost"
            onClick={() => setError(null)}
            className="mt-2 text-sm"
          >
            Đóng
          </Button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng mức độ</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{levels.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {levels.filter(l => !l.isDeleted && l.isActive).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đã xóa</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {levels.filter(l => l.isDeleted).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang tải</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {isLoading ? '...' : 'Xong'}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showDeletedOnly}
              onChange={(e) => setShowDeletedOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Chỉ hiển thị mức độ đã xóa</span>
          </label>
        </div>
      </div>

      {/* Level List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : (
          (() => {
            const filteredLevels = levels.filter(level => showDeletedOnly ? level.isDeleted : true);
            return filteredLevels.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg font-medium mb-2">
                  {showDeletedOnly ? 'Không có mức độ nào đã xóa' : 'Chưa có mức độ nào'}
                </p>
                <p className="text-sm">
                  {showDeletedOnly 
                    ? 'Tất cả mức độ đang hoạt động.' 
                    : 'Hãy tạo mức độ mới để bắt đầu.'}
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
                        Tên mức độ
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thứ tự hiển thị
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
                    {filteredLevels
                      .sort((a, b) => {
                        // Sắp xếp: deleted ở cuối, sau đó theo displayOrder
                        if (a.isDeleted !== b.isDeleted) {
                          return a.isDeleted ? 1 : -1;
                        }
                        return (a.displayOrder || 0) - (b.displayOrder || 0);
                      })
                      .map((level, index) => (
                        <tr 
                          key={level.id} 
                          className={`hover:bg-gray-50 ${level.isDeleted ? 'opacity-60 bg-red-50' : ''}`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {level.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {level.displayOrder || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {level.isDeleted ? (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                Đã xóa
                              </span>
                            ) : level.isActive === false ? (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                Không hoạt động
                              </span>
                            ) : (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                Hoạt động
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              {level.isDeleted ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRestore(level.id)}
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                  <RotateCcw className="h-4 w-4 mr-1" />
                                  Khôi phục
                                </Button>
                              ) : (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(level)}
                                    className="text-blue-600 hover:text-blue-700"
                                    title="Chỉnh sửa"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDelete(level.id)}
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
            );
          })()
        )}
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsFormOpen(false)} />

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {formMode === 'create' ? 'Thêm mức độ mới' : 'Chỉnh sửa mức độ'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Body */}
                <div className="px-6 py-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên mức độ <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="VD: Nhận biết, Thông hiểu, Vận dụng..."
                      required
                      autoFocus
                    />
                  </div>
                </div>

                {/* Footer */}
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
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo mức độ' : 'Cập nhật'}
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

