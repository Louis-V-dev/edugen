import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useQuestionTypes } from '../../../hooks/useQuestionTypes';
import type { QuestionTypeResponse } from '../../../types';
import type { QuestionTypeRequest } from '../../../services/questionTypeService';
import { notify } from '../../../components/common/Toast';

interface QuestionTypeForm {
  name: string;
  displayName: string;
  description: string;
  displayOrder: number | null;
}

export const QuestionTypeManagement = () => {
  const {
    questionTypes,
    isLoading,
    error,
    fetchQuestionTypes,
    createQuestionType,
    updateQuestionType,
    deleteQuestionType,
    restoreQuestionType,
    clearError,
  } = useQuestionTypes();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingQuestionType, setEditingQuestionType] = useState<QuestionTypeResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<QuestionTypeForm>({
    name: '',
    displayName: '',
    description: '',
    displayOrder: null,
  });
  const [showDeletedOnly, setShowDeletedOnly] = useState(false);

  useEffect(() => {
    fetchQuestionTypes();
  }, [fetchQuestionTypes]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingQuestionType(null);
    setFormData({
      name: '',
      displayName: '',
      description: '',
      displayOrder: null,
    });
    setIsFormOpen(true);
  };

  const handleEdit = (questionType: QuestionTypeResponse) => {
    setFormMode('edit');
    setEditingQuestionType(questionType);
    setFormData({
      name: questionType.name,
      displayName: questionType.displayName,
      description: questionType.description || '',
      displayOrder: questionType.displayOrder || null,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    const questionTypeToDelete = questionTypes.find(qt => qt.id === id);
    const questionTypeName = questionTypeToDelete?.displayName || 'loại câu hỏi này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa "${questionTypeName}"?`)) {
      try {
        await deleteQuestionType(id);
        notify.success('Xóa loại câu hỏi thành công!', { autoClose: 2000 });
      } catch (err) {
        console.error('Error deleting question type:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa loại câu hỏi';
        notify.error(errorMessage);
      }
    }
  };

  const handleRestore = async (id: number) => {
    const questionTypeToRestore = questionTypes.find(qt => qt.id === id);
    const questionTypeName = questionTypeToRestore?.displayName || 'loại câu hỏi này';
    
    if (window.confirm(`Bạn có chắc chắn muốn khôi phục "${questionTypeName}"?`)) {
      try {
        await restoreQuestionType(id);
        notify.success('Khôi phục loại câu hỏi thành công!', { autoClose: 2000 });
      } catch (err) {
        console.error('Error restoring question type:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể khôi phục loại câu hỏi';
        notify.error(errorMessage);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Vui lòng nhập mã loại câu hỏi');
      return;
    }

    if (!formData.displayName.trim()) {
      alert('Vui lòng nhập tên hiển thị');
      return;
    }

    setSubmitting(true);
    try {
      const payload: QuestionTypeRequest = {
        name: formData.name.trim().toUpperCase(),
        displayName: formData.displayName.trim(),
        description: formData.description.trim() || undefined,
        displayOrder: formData.displayOrder || undefined,
      };

      if (formMode === 'create') {
        const created = await createQuestionType(payload);
        if (created) {
          notify.success('Tạo loại câu hỏi thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingQuestionType(null);
          setFormData({
            name: '',
            displayName: '',
            description: '',
            displayOrder: null,
          });
        }
      } else if (editingQuestionType) {
        const updated = await updateQuestionType(editingQuestionType.id, payload);
        if (updated) {
          notify.success('Cập nhật loại câu hỏi thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingQuestionType(null);
          setFormData({
            name: '',
            displayName: '',
            description: '',
            displayOrder: null,
          });
        }
      }
    } catch (err) {
      console.error('Error submitting question type:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra';
      notify.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý loại câu hỏi</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các loại câu hỏi (Trắc nghiệm, Tự luận)
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchQuestionTypes}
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
            Thêm loại câu hỏi
          </Button>
        </div>
      </div>

      {/* Error Message */}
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

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng loại câu hỏi</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{questionTypes.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {questionTypes.filter(qt => !qt.isDeleted && qt.isActive).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đã xóa</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {questionTypes.filter(qt => qt.isDeleted).length}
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
            <span className="text-sm text-gray-700">Chỉ hiển thị loại câu hỏi đã xóa</span>
          </label>
        </div>
      </div>

      {/* Question Type List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : (
          (() => {
            const filteredQuestionTypes = questionTypes.filter(qt => showDeletedOnly ? qt.isDeleted : true);
            return filteredQuestionTypes.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg font-medium mb-2">
                  {showDeletedOnly ? 'Không có loại câu hỏi nào đã xóa' : 'Chưa có loại câu hỏi nào'}
                </p>
                <p className="text-sm">
                  {showDeletedOnly 
                    ? 'Tất cả loại câu hỏi đang hoạt động.' 
                    : 'Hãy tạo loại câu hỏi mới để bắt đầu.'}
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
                        Mã loại
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tên hiển thị
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mô tả
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thứ tự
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
                    {filteredQuestionTypes
                      .sort((a, b) => {
                        // Sắp xếp: deleted ở cuối, sau đó theo displayOrder
                        if (a.isDeleted !== b.isDeleted) {
                          return a.isDeleted ? 1 : -1;
                        }
                        return (a.displayOrder || 0) - (b.displayOrder || 0);
                      })
                      .map((questionType, index) => (
                        <tr 
                          key={questionType.id} 
                          className={`hover:bg-gray-50 ${questionType.isDeleted ? 'opacity-60 bg-red-50' : ''}`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                            {questionType.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {questionType.displayName}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {questionType.description || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {questionType.displayOrder || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {questionType.isDeleted ? (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                Đã xóa
                              </span>
                            ) : questionType.isActive === false ? (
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
                              {questionType.isDeleted ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRestore(questionType.id)}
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
                                    onClick={() => handleEdit(questionType)}
                                    className="text-blue-600 hover:text-blue-700"
                                    title="Chỉnh sửa"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDelete(questionType.id)}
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
                    {formMode === 'create' ? 'Thêm loại câu hỏi mới' : 'Chỉnh sửa loại câu hỏi'}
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
                <div className="px-6 py-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mã loại câu hỏi <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="VD: MULTIPLE_CHOICE, ESSAY"
                      required
                      autoFocus
                    />
                    <p className="mt-1 text-xs text-gray-500">Mã sẽ được chuyển thành chữ in hoa</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên hiển thị <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      placeholder="VD: Trắc nghiệm, Tự luận"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mô tả
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Mô tả về loại câu hỏi này..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Thứ tự hiển thị
                    </label>
                    <Input
                      type="number"
                      value={formData.displayOrder || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        displayOrder: e.target.value ? parseInt(e.target.value, 10) : null 
                      })}
                      placeholder="VD: 1, 2, 3..."
                      min="0"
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
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo loại câu hỏi' : 'Cập nhật'}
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
