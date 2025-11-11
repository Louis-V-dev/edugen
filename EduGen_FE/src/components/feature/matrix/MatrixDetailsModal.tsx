import { useEffect, useState, useMemo } from 'react';
import { Plus, X, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useMatrixDetails } from '../../../hooks/useMatrixDetails';
import { useTopics } from '../../../hooks/useTopics';
import { useQuestionTypes } from '../../../hooks/useQuestionTypes';
import { useSkills } from '../../../hooks/useSkills';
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
    pageData,
    isLoading,
    error,
    searchMatrixDetails,
    createMatrixDetail,
    updateMatrixDetail,
    deleteMatrixDetail,
    clearError,
  } = useMatrixDetails();

  const { topics, fetchTopics } = useTopics();
  const { questionTypes, fetchQuestionTypes } = useQuestionTypes();
  const { skills, fetchSkills } = useSkills();
  const { levels, fetchLevels } = useLevels();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingDetail, setEditingDetail] = useState<MatrixDetailResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<MatrixDetailForm>({
    matrixId: matrix.id,
    topicId: 0,
    levelId: 0,
    quantity: 0,
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (isOpen) {
      // Use searchMatrixDetails with pagination for this specific matrix
      searchMatrixDetails({
        matrixId: matrix.id,
        page: currentPage,
        size: pageSize,
        sort: 'id,asc',
      });
      // Fetch topics for this matrix's grade so the select shows only relevant topics
      if (typeof matrix?.gradeId === 'number') {
        fetchTopics(matrix.gradeId);
      } else {
        fetchTopics();
      }
      fetchQuestionTypes();
      fetchSkills();
      fetchLevels();
    }
  }, [isOpen, matrix.id, currentPage, pageSize, searchMatrixDetails, matrix?.gradeId, fetchTopics, fetchQuestionTypes, fetchSkills, fetchLevels]);

  // Debug: log topics and matrix grade when they change to help troubleshoot empty lists
  useEffect(() => {
    if (isOpen) {
      console.log(`MatrixDetailsModal: matrix.gradeId=${matrix?.gradeId}, topics.length=${topics.length}`);
    }
  }, [isOpen, matrix?.gradeId, topics.length]);

  // Calculate summary from matrixDetails (already filtered by backend)
  const totalQuestions = useMemo(() => {
    return matrixDetails.reduce((sum, d) => sum + d.quantity, 0);
  }, [matrixDetails]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0); // Reset to first page on page size change
  };

  const handleRefresh = () => {
    searchMatrixDetails({
      matrixId: matrix.id,
      page: currentPage,
      size: pageSize,
      sort: 'id,asc',
    });
  };


  const handleCreate = () => {
    setFormMode('create');
    setEditingDetail(null);
    setFormData({
      matrixId: matrix.id,
      topicId: 0,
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
      topicId: detail.topicId,
      levelId: detail.levelId,
      questionTypeId: detail.questionTypeId || undefined,
      skillId: detail.skillId || undefined,
      quantity: detail.quantity,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chi tiết này?')) {
      try {
        await deleteMatrixDetail(id);
        // Refresh data with proper filter for this matrix
        handleRefresh();
      } catch (err) {
        console.error('Error deleting matrix detail:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa chi tiết ma trận');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.topicId === 0) {
      alert('Vui lòng chọn chủ đề');
      return;
    }

    if (!formData.questionTypeId || formData.questionTypeId === 0) {
      alert('Vui lòng chọn loại câu hỏi');
      return;
    }

    if (!formData.skillId || formData.skillId === 0) {
      alert('Vui lòng chọn kỹ năng');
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
        topicId: formData.topicId,
        levelId: formData.levelId,
        questionTypeId: formData.questionTypeId || null,
        skillId: formData.skillId || null,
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
        // Close form immediately
        setIsFormOpen(false);
        setEditingDetail(null);
        setFormData({ matrixId: matrix.id, topicId: 0, levelId: 0, quantity: 0 });

        // Refresh data with proper filter for this matrix
        handleRefresh();
      }
    } catch (err) {
      console.error('Error submitting matrix detail:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const getTopicName = (topicId: number) => {
    const topic = topics.find(t => t.id === topicId);
    return topic ? ((topic as any).topicName || (topic as any).name) : `ID: ${topicId}`;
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

        <div className="relative bg-white rounded-lg shadow-xl transform transition-all w-full max-w-7xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
            <div className="text-white">
              <h2 className="text-2xl font-bold">{matrix.name}</h2>
              <p className="text-blue-100 text-sm mt-1">
                Chi tiết phân bổ câu hỏi theo chủ đề và mức độ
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
              Chi tiết phân bổ ({pageData?.totalElements || 0})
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
            ) : matrixDetails.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg font-medium mb-2">Chưa có chi tiết nào</p>
                <p className="text-sm">Hãy thêm chi tiết phân bổ câu hỏi cho ma trận này.</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          STT
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Chủ đề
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
                      {matrixDetails.map((detail, index) => (
                        <tr key={detail.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {currentPage * pageSize + index + 1}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {detail.topicName ?? getTopicName(detail.topicId)}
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

                {/* Pagination Controls */}
                {pageData && pageData.totalPages > 1 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-700">
                        Hiển thị {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, pageData.totalElements)} trong tổng số {pageData.totalElements}
                      </span>
                      <select
                        value={pageSize}
                        onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                        className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={5}>5 / trang</option>
                        <option value={10}>10 / trang</option>
                        <option value={20}>20 / trang</option>
                        <option value={50}>50 / trang</option>
                      </select>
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
                        {Array.from({ length: Math.min(5, pageData.totalPages) }, (_, i) => {
                          let pageNum;
                          if (pageData.totalPages <= 5) {
                            pageNum = i;
                          } else if (currentPage < 3) {
                            pageNum = i;
                          } else if (currentPage > pageData.totalPages - 4) {
                            pageNum = pageData.totalPages - 5 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }

                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? 'default' : 'outline'}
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
                        disabled={currentPage >= pageData.totalPages - 1}
                        className="flex items-center gap-1"
                      >
                        Sau
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Form Modal (nested) */}
          {isFormOpen && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
              <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
                <form onSubmit={handleSubmit}>
                  {/* Form Header */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900">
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
                  <div className="px-4 py-3 grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Chủ đề <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={(formData as any).topicId}
                        onChange={(e) => setFormData({ ...formData, topicId: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value={0}>Chọn chủ đề</option>
                        {topics
                          .filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId))
                          .map((topic: any) => (
                            <option key={topic.id} value={topic.id}>
                              {topic.topicName || topic.name}
                            </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại câu hỏi <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={(formData as any).questionTypeId || 0}
                        onChange={(e) => setFormData({ ...formData, questionTypeId: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value={0}>Chọn loại câu hỏi</option>
                        {questionTypes
                          .filter((qt: any) => qt.isActive && !qt.isDeleted)
                          .map((questionType: any) => (
                            <option key={questionType.id} value={questionType.id}>
                              {questionType.displayName || questionType.name}
                            </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kỹ năng <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={(formData as any).skillId || 0}
                        onChange={(e) => setFormData({ ...formData, skillId: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value={0}>Chọn kỹ năng</option>
                        {skills
                          .filter((s: any) => s.status === 'active')
                          .map((skill: any) => (
                            <option key={skill.id} value={skill.id}>
                              {skill.name}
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
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        Số lượng <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="number"
                        value={String(formData.quantity)}
                        onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                        min={0}
                        className="w-full text-sm"
                        required
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setIsFormOpen(false)} disabled={submitting} size="sm">
                      Hủy
                    </Button>
                    <Button type="submit" disabled={submitting} size="sm">
                      {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo' : 'Lưu'}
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
