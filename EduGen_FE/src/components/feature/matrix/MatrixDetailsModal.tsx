import { useEffect, useState, useMemo } from 'react';
import { Plus, X, Edit, Trash2, ChevronLeft, ChevronRight, Filter, Table, List } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useMatrixDetails } from '../../../hooks/useMatrixDetails';
import { useTopics } from '../../../hooks/useTopics';
import { useQuestionTypes } from '../../../hooks/useQuestionTypes';
import { useSkills } from '../../../hooks/useSkills';
import { useLevels } from '../../../hooks/useLevels';
import { MatrixTableView } from './MatrixTableView';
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

  // View mode: 'list' or 'matrix'
  const [viewMode, setViewMode] = useState<'list' | 'matrix'>('list');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // All matrix details for matrix view (without pagination)
  const [allMatrixDetails, setAllMatrixDetails] = useState<MatrixDetailResponse[]>([]);
  const [isLoadingAllDetails, setIsLoadingAllDetails] = useState(false);

  // Filter state for client-side filtering
  const [filterQuestionTypeId, setFilterQuestionTypeId] = useState<number | undefined>(undefined);
  const [filterSkillId, setFilterSkillId] = useState<number | undefined>(undefined);
  const [filterLevelId, setFilterLevelId] = useState<number | undefined>(undefined);

  // Load data for list view
  useEffect(() => {
    if (isOpen && viewMode === 'list') {
      // Use searchMatrixDetails with pagination for this specific matrix
      searchMatrixDetails({
        matrixId: matrix.id,
        page: currentPage,
        size: pageSize,
        sort: 'id,asc',
      });
    }
  }, [isOpen, viewMode, matrix.id, currentPage, pageSize, searchMatrixDetails]);

  // Load all data for matrix view (no pagination)
  useEffect(() => {
    if (isOpen && viewMode === 'matrix') {
      setIsLoadingAllDetails(true);
      // Load all matrix details with large page size
      searchMatrixDetails({
        matrixId: matrix.id,
        page: 0,
        size: 1000, // Large size to get all details
        sort: 'id,asc',
      });
      // Note: isLoading state from hook will handle loading state
    }
  }, [isOpen, viewMode, matrix.id, searchMatrixDetails]);

  // Update allMatrixDetails when matrixDetails changes in matrix view
  useEffect(() => {
    if (viewMode === 'matrix') {
      if (matrixDetails.length > 0) {
        setAllMatrixDetails([...matrixDetails]);
        setIsLoadingAllDetails(false);
      } else if (!isLoading) {
        setIsLoadingAllDetails(false);
      }
    }
  }, [viewMode, matrixDetails, isLoading]);

  // Fetch metadata (topics, questionTypes, skills, levels)
  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen, matrix?.gradeId, fetchTopics, fetchQuestionTypes, fetchSkills, fetchLevels]);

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

  // Client-side filtering for questionTypeId, skillId and levelId (backend doesn't support these filters)
  const filteredDetails = useMemo(() => {
    return matrixDetails.filter(detail => {
      // Filter by questionTypeId if selected
      if (filterQuestionTypeId && detail.questionTypeId !== filterQuestionTypeId) {
        return false;
      }
      // Filter by skillId if selected
      if (filterSkillId && detail.skillId !== filterSkillId) {
        return false;
      }
      // Filter by levelId if selected
      if (filterLevelId && detail.levelId !== filterLevelId) {
        return false;
      }
      return true;
    });
  }, [matrixDetails, filterQuestionTypeId, filterSkillId, filterLevelId]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0); // Reset to first page on page size change
  };

  const handleRefresh = () => {
    if (viewMode === 'list') {
      searchMatrixDetails({
        matrixId: matrix.id,
        page: currentPage,
        size: pageSize,
        sort: 'id,asc',
      });
    } else {
      // Refresh all data for matrix view
      searchMatrixDetails({
        matrixId: matrix.id,
        page: 0,
        size: 1000,
        sort: 'id,asc',
      });
    }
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
    
    // Nếu skill là "Viết", đảm bảo questionTypeId là "Tự luận"
    const selectedSkillId = detail.skillId;
    const selectedSkill = skills.find((s: any) => s.id === selectedSkillId);
    const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || selectedSkill?.name?.toLowerCase().includes('writing') || selectedSkillId === 2;
    
    let questionTypeId = detail.questionTypeId || undefined;
    if (isWritingSkill && !questionTypeId) {
      // Tìm question type "Tự luận"
      const essayQuestionType = questionTypes.find(
        (qt: any) => 
          (qt.displayName || qt.name).toLowerCase().includes('tự luận') || 
          (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
          (qt.displayName || qt.name).toLowerCase().includes('essay')
      );
      if (essayQuestionType) {
        questionTypeId = essayQuestionType.id;
      }
    }
    
    setFormData({
      matrixId: detail.matrixId,
      topicId: detail.topicId,
      levelId: detail.levelId,
      questionTypeId: questionTypeId,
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

    // Check for duplicate detail (same skillId + topicId + levelId + questionTypeId)
    // Skip check if editing the same detail
    const existingDetail = matrixDetails.find(
      (detail) =>
        detail.skillId === formData.skillId &&
        detail.topicId === formData.topicId &&
        detail.levelId === formData.levelId &&
        detail.questionTypeId === formData.questionTypeId &&
        (formMode === 'create' || detail.id !== editingDetail?.id) // If editing, exclude current detail
    );

    if (existingDetail) {
      alert(
        `Đã tồn tại chi tiết với:\n\n` +
        `- Kỹ năng: ${skills.find((s: any) => s.id === formData.skillId)?.name || 'N/A'}\n` +
        `- Chủ đề: ${topics.find((t: any) => t.id === formData.topicId)?.topicName || topics.find((t: any) => t.id === formData.topicId)?.name || 'N/A'}\n` +
        `- Mức độ: ${levels.find((l: any) => l.id === formData.levelId)?.name || 'N/A'}\n` +
        `- Loại câu hỏi: ${questionTypes.find((qt: any) => qt.id === formData.questionTypeId)?.displayName || questionTypes.find((qt: any) => qt.id === formData.questionTypeId)?.name || 'N/A'}\n\n` +
        `Vui lòng chỉnh sửa chi tiết hiện có thay vì tạo mới.`
      );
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
        // Also refresh if in matrix view
        if (viewMode === 'matrix') {
          searchMatrixDetails({
            matrixId: matrix.id,
            page: 0,
            size: 1000,
            sort: 'id,asc',
          });
        }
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

  const getQuestionTypeName = (questionTypeId: number | null | undefined) => {
    if (!questionTypeId) return '-';
    const qt = questionTypes.find(q => q.id === questionTypeId);
    return qt ? (qt.displayName || qt.name) : `ID: ${questionTypeId}`;
  };

  const getSkillName = (skillId: number | null | undefined) => {
    if (!skillId) return '-';
    const skill = skills.find(s => s.id === skillId);
    return skill ? skill.name : `ID: ${skillId}`;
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

          {/* Actions Bar with Filters and View Toggle */}
          <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {viewMode === 'list' 
                    ? `Chi tiết phân bổ (${filteredDetails.length}/${pageData?.totalElements || 0})`
                    : 'Ma trận đề thi'}
                </h3>
                {/* View Mode Toggle */}
                <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-300">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                      viewMode === 'list'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <List className="h-4 w-4" />
                    Danh sách
                  </button>
                  <button
                    onClick={() => setViewMode('matrix')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                      viewMode === 'matrix'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Table className="h-4 w-4" />
                    Ma trận
                  </button>
                </div>
              </div>
              <Button
                size="sm"
                onClick={handleCreate}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md"
              >
                <Plus className="h-4 w-4" />
                Thêm chi tiết
              </Button>
            </div>

            {/* Filters - Only show in list view */}
            {viewMode === 'list' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-gray-700">Bộ lọc</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Loại câu hỏi
                    </label>
                    <select
                      value={filterQuestionTypeId || ''}
                      onChange={(e) => setFilterQuestionTypeId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    >
                      <option value="">Tất cả</option>
                      {questionTypes
                        .filter((qt: any) => qt.isActive && !qt.isDeleted)
                        .map((qt: any) => (
                          <option key={qt.id} value={qt.id}>
                            {qt.displayName || qt.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Loại kỹ năng
                    </label>
                    <select
                      value={filterSkillId || ''}
                      onChange={(e) => setFilterSkillId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    >
                      <option value="">Tất cả</option>
                      {skills
                        .filter((s: any) => s.status === 'active')
                        .map((s: any) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Mức độ
                    </label>
                    <select
                      value={filterLevelId || ''}
                      onChange={(e) => setFilterLevelId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    >
                      <option value="">Tất cả</option>
                      {levels
                        .filter((l: any) => !l.isDeleted && l.isActive)
                        .map((l: any) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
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

          {/* Content Area */}
          <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 320px)' }}>
            {viewMode === 'matrix' ? (
              // Matrix Table View
              isLoading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="animate-pulse">Đang tải ma trận...</div>
                </div>
              ) : allMatrixDetails.length === 0 && matrixDetails.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p className="text-lg font-medium mb-2">Chưa có chi tiết nào</p>
                  <p className="text-sm">Hãy thêm chi tiết phân bổ câu hỏi cho ma trận này.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <MatrixTableView
                    matrix={matrix}
                    matrixDetails={allMatrixDetails.length > 0 ? allMatrixDetails : matrixDetails}
                    skills={skills}
                    levels={levels}
                    questionTypes={questionTypes}
                    topics={topics}
                  />
                </div>
              )
            ) : (
              // List View
              isLoading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="animate-pulse">Đang tải...</div>
                </div>
              ) : filteredDetails.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p className="text-lg font-medium mb-2">Chưa có chi tiết nào</p>
                  <p className="text-sm">
                    {matrixDetails.length > 0
                      ? 'Không tìm thấy chi tiết phù hợp với bộ lọc. Hãy thử thay đổi bộ lọc.'
                      : 'Hãy thêm chi tiết phân bổ câu hỏi cho ma trận này.'}
                  </p>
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
                            Loại câu hỏi
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Kỹ năng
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
                              {currentPage * pageSize + index + 1}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {detail.topicName ?? getTopicName(detail.topicId)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {detail.questionTypeName ?? getQuestionTypeName(detail.questionTypeId)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {detail.skillName ?? getSkillName(detail.skillId)}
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
              )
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
                        Kỹ năng <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={(formData as any).skillId || 0}
                        onChange={(e) => {
                          const newSkillId = Number(e.target.value);
                          const selectedSkill = skills.find((s: any) => s.id === newSkillId);
                          const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || selectedSkill?.name?.toLowerCase().includes('writing') || newSkillId === 2;
                          
                          // Nếu chọn skill "Viết", luôn set questionTypeId thành "Tự luận"
                          if (isWritingSkill) {
                            // Tìm question type "Tự luận"
                            const essayQuestionType = questionTypes.find(
                              (qt: any) => 
                                (qt.displayName || qt.name).toLowerCase().includes('tự luận') || 
                                (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
                                (qt.displayName || qt.name).toLowerCase().includes('essay')
                            );
                            
                            if (essayQuestionType) {
                              setFormData({ 
                                ...formData, 
                                skillId: newSkillId,
                                questionTypeId: essayQuestionType.id
                              });
                            } else {
                              setFormData({ ...formData, skillId: newSkillId });
                            }
                          } else {
                            // Nếu chọn skill khác (ví dụ "Đọc"), giữ nguyên questionTypeId hiện tại
                            setFormData({ ...formData, skillId: newSkillId });
                          }
                        }}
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
                        Loại câu hỏi <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={(formData as any).questionTypeId || 0}
                        onChange={(e) => setFormData({ ...formData, questionTypeId: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                        disabled={(() => {
                          const selectedSkillId = (formData as any).skillId;
                          const selectedSkill = skills.find((s: any) => s.id === selectedSkillId);
                          const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || selectedSkill?.name?.toLowerCase().includes('writing') || selectedSkillId === 2;
                          return isWritingSkill;
                        })()}
                      >
                        <option value={0}>Chọn loại câu hỏi</option>
                        {(() => {
                          const selectedSkillId = (formData as any).skillId;
                          const selectedSkill = skills.find((s: any) => s.id === selectedSkillId);
                          const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || selectedSkill?.name?.toLowerCase().includes('writing') || selectedSkillId === 2;
                          
                          // Nếu skill là "Viết", chỉ hiển thị "Tự luận"
                          if (isWritingSkill) {
                            const essayQuestionTypes = questionTypes.filter(
                              (qt: any) => 
                                qt.isActive && 
                                !qt.isDeleted &&
                                (
                                  (qt.displayName || qt.name).toLowerCase().includes('tự luận') ||
                                  (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
                                  (qt.displayName || qt.name).toLowerCase().includes('essay')
                                )
                            );
                            
                            return essayQuestionTypes.map((questionType: any) => (
                              <option key={questionType.id} value={questionType.id}>
                                {questionType.displayName || questionType.name}
                              </option>
                            ));
                          }
                          
                          // Nếu skill là "Đọc" hoặc khác, hiển thị tất cả question types
                          return questionTypes
                            .filter((qt: any) => qt.isActive && !qt.isDeleted)
                            .map((questionType: any) => (
                              <option key={questionType.id} value={questionType.id}>
                                {questionType.displayName || questionType.name}
                              </option>
                            ));
                        })()}
                      </select>
                      {(() => {
                        const selectedSkillId = (formData as any).skillId;
                        const selectedSkill = skills.find((s: any) => s.id === selectedSkillId);
                        const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || selectedSkill?.name?.toLowerCase().includes('writing') || selectedSkillId === 2;
                        
                        if (isWritingSkill) {
                          return (
                            <p className="mt-1 text-xs text-gray-500">
                              Kỹ năng "Viết" chỉ hỗ trợ loại câu hỏi "Tự luận"
                            </p>
                          );
                        }
                        return null;
                      })()}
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
