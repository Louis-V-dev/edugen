import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, X, FileText } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useMatrices } from '../../../hooks/useMatrices';
import { useGrades } from '../../../hooks/useGrades';
import { MatrixDetailsModal } from '../../../components/feature/matrix/MatrixDetailsModal';
import type { MatrixResponse, MatrixRequest } from '../../../types';

interface MatrixForm extends MatrixRequest {
  id?: number;
}

export const MatrixManagement = () => {
  const {
    matrices,
    isLoading,
    error,
    fetchMatrices,
    createMatrix,
    updateMatrix,
    deleteMatrix,
    clearError,
  } = useMatrices();

  const { grades, fetchGrades } = useGrades();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingMatrix, setEditingMatrix] = useState<MatrixResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<MatrixForm>({
    gradeId: 0,
    name: '',
    totalQuestions: 0,
  });

  // State for matrix details modal
  const [selectedMatrix, setSelectedMatrix] = useState<MatrixResponse | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  useEffect(() => {
    fetchMatrices();
    fetchGrades();
  }, [fetchMatrices, fetchGrades]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingMatrix(null);
    setFormData({
      gradeId: 0,
      name: '',
      totalQuestions: 0,
    });
    setIsFormOpen(true);
  };

  const handleEdit = (matrix: MatrixResponse) => {
    setFormMode('edit');
    setEditingMatrix(matrix);
    setFormData({
      gradeId: matrix.gradeId,
      name: matrix.name,
      totalQuestions: matrix.totalQuestions,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa ma trận này?')) {
      try {
        await deleteMatrix(id);
      } catch (err) {
        console.error('Error deleting matrix:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa ma trận');
      }
    }
  };

  const handleViewDetails = (matrix: MatrixResponse) => {
    setSelectedMatrix(matrix);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedMatrix(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên ma trận');
      return;
    }

    if (formData.gradeId === 0) {
      alert('Vui lòng chọn khối lớp');
      return;
    }

    if (formData.totalQuestions <= 0) {
      alert('Tổng số câu hỏi phải lớn hơn 0');
      return;
    }

    setSubmitting(true);
    try {
      const requestData: MatrixRequest = {
        gradeId: formData.gradeId,
        name: formData.name.trim(),
        totalQuestions: formData.totalQuestions,
      };

      if (formMode === 'create') {
        const created = await createMatrix(requestData);
        if (created) {
          setIsFormOpen(false);
          setEditingMatrix(null);
          setFormData({ gradeId: 0, name: '', totalQuestions: 0 });
        }
      } else if (editingMatrix) {
        const updated = await updateMatrix(editingMatrix.id, requestData);
        if (updated) {
          setIsFormOpen(false);
          setEditingMatrix(null);
          setFormData({ gradeId: 0, name: '', totalQuestions: 0 });
        }
      }
    } catch (err) {
      console.error('Error submitting matrix:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const getGradeName = (gradeId: number) => {
    const grade = grades.find(g => g.gradeId === gradeId);
    return grade ? grade.gradeName : `ID: ${gradeId}`;
  };

  const filteredMatrices = matrices;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý ma trận đề</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các ma trận đề thi theo khối lớp
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchMatrices}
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
            Thêm ma trận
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng ma trận</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{matrices.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng câu hỏi</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {matrices.reduce((sum, m) => sum + m.totalQuestions, 0)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Trạng thái</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {isLoading ? '...' : 'Sẵn sàng'}
          </div>
        </div>
      </div>

      {/* Matrix List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : filteredMatrices.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Chưa có ma trận nào</p>
            <p className="text-sm">Hãy tạo ma trận mới để bắt đầu.</p>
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
                    Tên ma trận
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Khối lớp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tổng câu hỏi
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMatrices.map((matrix, index) => (
                  <tr key={matrix.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {matrix.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getGradeName(matrix.gradeId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {matrix.totalQuestions} câu
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(matrix)}
                          className="text-green-600 hover:text-green-700"
                          title="Xem chi tiết"
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(matrix)}
                          className="text-blue-600 hover:text-blue-700"
                          title="Chỉnh sửa"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(matrix.id)}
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
                    {formMode === 'create' ? 'Thêm ma trận mới' : 'Chỉnh sửa ma trận'}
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
                      Khối lớp <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.gradeId}
                      onChange={(e) => setFormData({ ...formData, gradeId: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value={0}>Chọn khối lớp</option>
                      {grades.filter(g => g.status === 'active').map(grade => (
                        <option key={grade.gradeId} value={grade.gradeId}>
                          {grade.gradeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên ma trận <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="VD: Ma trận đề thi giữa kỳ I"
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tổng số câu hỏi <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={formData.totalQuestions}
                      onChange={(e) => setFormData({ ...formData, totalQuestions: Number(e.target.value) })}
                      placeholder="VD: 40"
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
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo ma trận' : 'Cập nhật'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Matrix Details Modal */}
      {selectedMatrix && (
        <MatrixDetailsModal
          matrix={selectedMatrix}
          isOpen={isDetailsModalOpen}
          onClose={handleCloseDetailsModal}
        />
      )}
    </div>
  );
};

