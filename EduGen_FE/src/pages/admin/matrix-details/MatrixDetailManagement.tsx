import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useMatrixDetails } from '../../../hooks/useMatrixDetails';
import { useMatrices } from '../../../hooks/useMatrices';
import { useLessons } from '../../../hooks/useLessons';
import { useLevels } from '../../../hooks/useLevels';
import type { MatrixDetailResponse, MatrixDetailRequest } from '../../../types';

interface MatrixDetailForm extends MatrixDetailRequest {
  id?: number;
}

export const MatrixDetailManagement = () => {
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

  const { matrices, fetchMatrices } = useMatrices();
  const { lessons, fetchLessons } = useLessons();
  const { levels, fetchLevels } = useLevels();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingDetail, setEditingDetail] = useState<MatrixDetailResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<MatrixDetailForm>({
    matrixId: 0,
    lessonId: 0,
    levelId: 0,
    quantity: 0,
  });
  const [filterMatrixId, setFilterMatrixId] = useState<number>(0);

  useEffect(() => {
    fetchMatrixDetails();
    fetchMatrices();
    fetchLessons();
    fetchLevels();
  }, [fetchMatrixDetails, fetchMatrices, fetchLessons, fetchLevels]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingDetail(null);
    setFormData({
      matrixId: filterMatrixId || 0,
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
    if (window.confirm('Bạn có chắc chắn muốn xóa chi tiết ma trận này?')) {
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
    
    if (formData.matrixId === 0) {
      alert('Vui lòng chọn ma trận');
      return;
    }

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

    setSubmitting(true);
    try {
      const requestData: MatrixDetailRequest = {
        matrixId: formData.matrixId,
        lessonId: formData.lessonId,
        levelId: formData.levelId,
        quantity: formData.quantity,
      };

      if (formMode === 'create') {
        const created = await createMatrixDetail(requestData);
        if (created) {
          setIsFormOpen(false);
          setEditingDetail(null);
          setFormData({ matrixId: 0, lessonId: 0, levelId: 0, quantity: 0 });
        }
      } else if (editingDetail) {
        const updated = await updateMatrixDetail(editingDetail.id, requestData);
        if (updated) {
          setIsFormOpen(false);
          setEditingDetail(null);
          setFormData({ matrixId: 0, lessonId: 0, levelId: 0, quantity: 0 });
        }
      }
    } catch (err) {
      console.error('Error submitting matrix detail:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const getMatrixName = (matrixId: number) => {
    const matrix = matrices.find(m => m.id === matrixId);
    return matrix ? matrix.name : `ID: ${matrixId}`;
  };

  const getLessonName = (lessonId: number) => {
    const lesson = lessons.find(l => l.id === lessonId);
    return lesson ? lesson.name : `ID: ${lessonId}`;
  };

  const getLevelName = (levelId: number) => {
    const level = levels.find(l => l.id === levelId);
    return level ? level.name : `ID: ${levelId}`;
  };

  const filteredDetails = matrixDetails.filter(detail =>
    filterMatrixId === 0 || detail.matrixId === filterMatrixId
  );

  // Group by matrix and calculate totals
  const matrixSummary = filteredDetails.reduce((acc, detail) => {
    const key = detail.matrixId;
    if (!acc[key]) {
      acc[key] = { total: 0, count: 0 };
    }
    acc[key].total += detail.quantity;
    acc[key].count += 1;
    return acc;
  }, {} as Record<number, { total: number; count: number }>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý chi tiết ma trận</h1>
          <p className="mt-2 text-sm text-gray-600">
            Phân bổ số lượng câu hỏi theo bài học và mức độ cho từng ma trận
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchMatrixDetails}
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
            Thêm chi tiết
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
          <div className="text-sm text-gray-600">Tổng chi tiết</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{matrixDetails.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng câu hỏi</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {matrixDetails.reduce((sum, d) => sum + d.quantity, 0)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Ma trận đang lọc</div>
          <div className="text-2xl font-bold text-purple-600 mt-1">
            {filterMatrixId === 0 ? 'Tất cả' : filteredDetails.length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Trạng thái</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {isLoading ? '...' : 'Sẵn sàng'}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Lọc theo ma trận:</label>
          <select
            value={filterMatrixId}
            onChange={(e) => setFilterMatrixId(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={0}>Tất cả ma trận</option>
            {matrices.map(matrix => (
              <option key={matrix.id} value={matrix.id}>
                {matrix.name}
              </option>
            ))}
          </select>
          {filterMatrixId > 0 && matrixSummary[filterMatrixId] && (
            <span className="text-sm text-gray-600">
              ({matrixSummary[filterMatrixId].count} chi tiết, 
              {matrixSummary[filterMatrixId].total} câu hỏi)
            </span>
          )}
        </div>
      </div>

      {/* Matrix Detail List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : filteredDetails.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Chưa có chi tiết ma trận nào</p>
            <p className="text-sm">Hãy tạo chi tiết ma trận mới để bắt đầu.</p>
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
                    Ma trận
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bài học
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mức độ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số lượng
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDetails.map((detail, index) => (
                  <tr key={detail.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getMatrixName(detail.matrixId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getLessonName(detail.lessonId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getLevelName(detail.levelId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {detail.quantity} câu
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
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
                    {formMode === 'create' ? 'Thêm chi tiết ma trận' : 'Chỉnh sửa chi tiết ma trận'}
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
                      Ma trận <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.matrixId}
                      onChange={(e) => setFormData({ ...formData, matrixId: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value={0}>Chọn ma trận</option>
                      {matrices.map(matrix => (
                        <option key={matrix.id} value={matrix.id}>
                          {matrix.name}
                        </option>
                      ))}
                    </select>
                  </div>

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
                      {lessons.map(lesson => (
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
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo chi tiết' : 'Cập nhật'}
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

