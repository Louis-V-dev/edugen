import { useEffect, useState, useMemo } from 'react';
import { Plus, X, Edit, Trash2 } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useMatrixDetails } from '../../../hooks/useMatrixDetails';
import { useLessons } from '../../../hooks/useLessons';
import { useLevels } from '../../../hooks/useLevels';
import type { MatrixResponse, MatrixDetailResponse, MatrixDetailRequest } from '../../../types';

interface MatrixDetailsModalProps {
  matrix: MatrixResponse;
  isOpen: boolean;
  onClose: () => void;
}

interface MatrixDetailForm extends MatrixDetailRequest {
  id?: number;
}

export const MatrixDetailsModal: React.FC<MatrixDetailsModalProps> = ({ matrix, isOpen, onClose }) => {
  const {
    matrixDetails,
    isLoading,
    error,
    fetchMatrixDetails,
    createMatrixDetail,
    updateMatrixDetail,
    deleteMatrixDetail,
    clearError,
  } = useMatrixDetails();

  const { lessons, fetchLessons } = useLessons();
  const { levels, fetchLevels } = useLevels();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingDetail, setEditingDetail] = useState<MatrixDetailResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<MatrixDetailForm>({
    matrixId: matrix.id,
    lessonId: 0,
    levelId: 0,
    quantity: 0,
  });

  useEffect(() => {
    if (isOpen) {
      fetchMatrixDetails();
      // Fetch all lessons to display names correctly in the table
      fetchLessons();
      fetchLevels();
    }
  }, [isOpen, fetchMatrixDetails, fetchLessons, fetchLevels]);


  // Filter details for this specific matrix - use useMemo to ensure recalculation
  const filteredDetails = useMemo(() => {
    console.log('Recalculating filteredDetails, matrixDetails length:', matrixDetails.length);
    return matrixDetails.filter(d => d.matrixId === matrix.id);
  }, [matrixDetails, matrix.id]);

  // Calculate summary
  const totalQuestions = useMemo(() => {
    return filteredDetails.reduce((sum, d) => sum + d.quantity, 0);
  }, [filteredDetails]);


  const handleCreate = () => {
    setFormMode('create');
    setEditingDetail(null);
    setFormData({
      matrixId: matrix.id,
      lessonId: 0,
      levelId: 0,
      quantity: 0,
    });
    setIsFormOpen(true);
  };

  const handleEdit = (detail: MatrixDetailResponse) => {
    setFormMode('edit');
    setEditingDetail(detail);
    setFormData({
      matrixId: detail.matrixId,
      lessonId: detail.lessonId,
      levelId: detail.levelId,
      quantity: detail.quantity,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chi tiết này?')) {
      try {
        await deleteMatrixDetail(id);
      } catch (err) {
        console.error('Error deleting matrix detail:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa chi tiết ma trận');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.lessonId === 0) {
      alert('Vui lòng chọn bài học');
      return;
    }

    if (formData.levelId === 0) {
      alert('Vui lòng chọn mức độ');
      return;
    }

    if (formData.quantity < 0) {
      alert('Số lượng phải lớn hơn hoặc bằng 0');
      return;
    }

    // Calculate total questions after adding/updating this detail
    let currentTotal = totalQuestions;

    // If editing, subtract the old quantity first
    if (formMode === 'edit' && editingDetail) {
      currentTotal -= editingDetail.quantity;
    }

    // Add the new quantity
    const newTotal = currentTotal + formData.quantity;

    // Check if exceeds matrix total
    if (newTotal > matrix.totalQuestions) {
      const remaining = matrix.totalQuestions - currentTotal;
      alert(
        `Số lượng câu hỏi vượt quá giới hạn!\n\n` +
        `Tổng câu hỏi trong ma trận: ${matrix.totalQuestions}\n` +
        `Đã phân bổ: ${currentTotal}\n` +
        `Còn lại: ${remaining}\n\n` +
        `Bạn chỉ có thể thêm tối đa ${remaining} câu.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const requestData: MatrixDetailRequest = {
        matrixId: matrix.id,
        lessonId: formData.lessonId,
        levelId: formData.levelId,
        quantity: formData.quantity,
      };

      let success = false;

      if (formMode === 'create') {
        const created = await createMatrixDetail(requestData);
        success = !!created;
      } else if (editingDetail) {
        const updated = await updateMatrixDetail(editingDetail.id, requestData);
        success = !!updated;
      }

      if (success) {
        // Close form immediately - hook already refreshed data
        setIsFormOpen(false);
        setEditingDetail(null);
        setFormData({ matrixId: matrix.id, lessonId: 0, levelId: 0, quantity: 0 });
      }
    } catch (err) {
      console.error('Error submitting matrix detail:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const getLessonName = (lessonId: number) => {
    const lesson = lessons.find(l => l.id === lessonId);
    return lesson ? lesson.name : `ID: ${lessonId}`;
  };

  const getLevelName = (levelId: number) => {
    const level = levels.find(l => l.id === levelId);
    return level ? level.name : `ID: ${levelId}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="relative bg-white rounded-lg shadow-xl transform transition-all w-full max-w-6xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
            <div className="text-white">
              <h2 className="text-2xl font-bold">{matrix.name}</h2>
              <p className="text-blue-100 text-sm mt-1">
                Chi tiết phân bổ câu hỏi theo bài học và mức độ
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Summary Stats */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-3 rounded-lg shadow-sm">
                <div className="text-xs text-gray-600">Tổng câu hỏi trong ma trận</div>
                <div className="text-2xl font-bold text-blue-600 mt-1">{matrix.totalQuestions}</div>
              </div>
              <div className="bg-white p-3 rounded-lg shadow-sm">
                <div className="text-xs text-gray-600">Đã phân bổ</div>
                <div className="text-2xl font-bold text-green-600 mt-1">{totalQuestions}</div>
              </div>
              <div className="bg-white p-3 rounded-lg shadow-sm">
                <div className="text-xs text-gray-600">Còn lại</div>
                <div className={`text-2xl font-bold mt-1 ${matrix.totalQuestions - totalQuestions === 0 ? 'text-green-600' : 'text-orange-600'}`}>
                  {matrix.totalQuestions - totalQuestions}
                </div>
              </div>
            </div>
          </div>

          {/* Actions Bar */}
          <div className="px-6 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Chi tiết phân bổ ({filteredDetails.length})
            </h3>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleCreate}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Thêm chi tiết
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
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

          {/* Details List */}
          <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 320px)' }}>
            {isLoading ? (
              <div className="p-8 text-center text-gray-500">
                <div className="animate-pulse">Đang tải...</div>
              </div>
            ) : filteredDetails.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg font-medium mb-2">Chưa có chi tiết nào</p>
                <p className="text-sm">Hãy thêm chi tiết phân bổ câu hỏi cho ma trận này.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        STT
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bài học
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mức độ
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Số lượng
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredDetails.map((detail, index) => (
                      <tr key={detail.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {getLessonName(detail.lessonId)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {getLevelName(detail.levelId)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-blue-600">
                          {detail.quantity} câu
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(detail)}
                              className="text-blue-600 hover:text-blue-700"
                              title="Chỉnh sửa"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(detail.id)}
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

          {/* Form Modal (nested) */}
          {isFormOpen && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900 bg-opacity-50">
              <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                <form onSubmit={handleSubmit}>
                  {/* Form Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {formMode === 'create' ? 'Thêm chi tiết mới' : 'Chỉnh sửa chi tiết'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="text-gray-400 hover:text-gray-500"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Form Body */}
                  <div className="px-6 py-4 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bài học <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.lessonId}
                        onChange={(e) => setFormData({ ...formData, lessonId: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value={0}>Chọn bài học</option>
                        {lessons.filter(lesson => lesson.gradeId === matrix.gradeId).map(lesson => (
                          <option key={lesson.id} value={lesson.id}>
                            {lesson.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mức độ <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.levelId}
                        onChange={(e) => setFormData({ ...formData, levelId: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value={0}>Chọn mức độ</option>
                        {levels.filter(l => !l.isDeleted && l.isActive).map(level => (
                          <option key={level.id} value={level.id}>
                            {level.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số lượng câu hỏi <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="number"
                        min={0}
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                        placeholder="VD: 10"
                        required
                      />
                    </div>
                  </div>

                  {/* Form Footer */}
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
                    >
                      {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Thêm' : 'Cập nhật'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

