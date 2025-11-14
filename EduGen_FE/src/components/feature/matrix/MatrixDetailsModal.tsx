import { useEffect, useState, useMemo } from 'react';
import { Plus, X, Edit, Trash2, ChevronLeft, ChevronRight, Filter, Table, List } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { notify } from '../../../components/common/Toast';
import { useMatrixDetails } from '../../../hooks/useMatrixDetails';
import { useTopics } from '../../../hooks/useTopics';
import { useSkills } from '../../../hooks/useSkills';
import { useLevels } from '../../../hooks/useLevels';
import { MatrixTableView } from './MatrixTableView';
import { QUESTION_TYPE_DETAILS } from '../../../constants/questionTypes';
import { matrixDetailService } from '../../../services/matrixDetailService';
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
  const { skills, fetchSkills } = useSkills();
  const { levels, fetchLevels } = useLevels();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingDetail, setEditingDetail] = useState<MatrixDetailResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<MatrixDetailForm>({
    matrixId: matrix.id,
    topicIds: [], // Changed from topicId to topicIds array
    levelId: 0,
    quantity: 0,
  });

  // Batch form state for creating multiple details at once
  const [batchFormData, setBatchFormData] = useState({
    skillId: 0,
    selectedTopicIds: [] as number[],
    quantities: {} as { [key: string]: number }, // key: "levelId-questionTypeId", value: quantity (chung cho tất cả topics)
  });

  // View mode: 'list' or 'matrix'
  const [viewMode, setViewMode] = useState<'list' | 'matrix'>('list');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // All matrix details for matrix view (without pagination)
  const [allMatrixDetails, setAllMatrixDetails] = useState<MatrixDetailResponse[]>([]);
  const [isLoadingAllDetails, setIsLoadingAllDetails] = useState(false);
  
  // All details for calculating total (loaded once when modal opens)
  const [allDetailsForTotal, setAllDetailsForTotal] = useState<MatrixDetailResponse[]>([]);

  // Filter state for client-side filtering
  const [filterQuestionTypeId, setFilterQuestionTypeId] = useState<number | undefined>(undefined);
  const [filterSkillId, setFilterSkillId] = useState<number | undefined>(undefined);
  const [filterLevelId, setFilterLevelId] = useState<number | undefined>(undefined);

  // Load all details once when modal opens to calculate total (for validation)
  useEffect(() => {
    if (isOpen) {
      // Load all details directly using service to calculate total allocated questions
      // This won't interfere with paginated list view
      matrixDetailService.searchMatrixDetails({
        matrixId: matrix.id,
        page: 0,
        size: 1000, // Large size to get all details
        sort: 'id,asc',
      }).then((data) => {
        setAllDetailsForTotal(data.data || []);
      }).catch((err) => {
        console.error('Error loading all details for total calculation:', err);
        setAllDetailsForTotal([]);
      });
    } else {
      // Reset when modal closes
      setAllDetailsForTotal([]);
    }
  }, [isOpen, matrix.id]);

  // Load data for list view with pagination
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
      fetchSkills();
      fetchLevels();
    }
  }, [isOpen, matrix?.gradeId, fetchTopics, fetchSkills, fetchLevels]);

  // Debug: log topics and matrix grade when they change to help troubleshoot empty lists
  useEffect(() => {
    if (isOpen) {
      console.log(`MatrixDetailsModal: matrix.gradeId=${matrix?.gradeId}, topics.length=${topics.length}`);
    }
  }, [isOpen, matrix?.gradeId, topics.length]);

  // Calculate summary from all matrix details
  // Use allDetailsForTotal (loaded once when modal opens) for accurate calculation
  const totalQuestions = useMemo(() => {
    if (viewMode === 'matrix' && allMatrixDetails.length > 0) {
      return allMatrixDetails.reduce((sum, d) => sum + d.quantity, 0);
    }
    // For list view, use allDetailsForTotal if available (accurate), otherwise use current matrixDetails
    if (allDetailsForTotal.length > 0) {
      return allDetailsForTotal.reduce((sum, d) => sum + d.quantity, 0);
    }
    // Fallback: calculate from current page (may be inaccurate if paginated)
    return matrixDetails.reduce((sum, d) => sum + d.quantity, 0);
  }, [matrixDetails, allMatrixDetails, allDetailsForTotal, viewMode]);

  // Check if all questions are allocated
  const isAllQuestionsAllocated = useMemo(() => {
    return totalQuestions === matrix.totalQuestions;
  }, [totalQuestions, matrix.totalQuestions]);

  // Auto-switch to list view if not all questions are allocated and currently in matrix view
  useEffect(() => {
    if (viewMode === 'matrix' && !isAllQuestionsAllocated) {
      setViewMode('list');
      notify.warn(`Chưa phân bổ đủ câu hỏi (${totalQuestions}/${matrix.totalQuestions}). Đã chuyển về chế độ danh sách.`);
    }
  }, [viewMode, isAllQuestionsAllocated, totalQuestions, matrix.totalQuestions, setViewMode]);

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
      topicIds: [], // Changed from topicId: 0 to topicIds: []
      levelId: 0,
      quantity: 0,
    });
    // Reset batch form data
    setBatchFormData({
      skillId: 0,
      selectedTopicIds: [],
      quantities: {},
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
      const essayQuestionType = QUESTION_TYPE_DETAILS.find(
        (qt) => 
          (qt.displayName || qt.name).toLowerCase().includes('tự luận') || 
          (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
          (qt.displayName || qt.name).toLowerCase().includes('essay')
      );
      if (essayQuestionType) {
        questionTypeId = essayQuestionType.id;
      }
    }
    
    // Extract topic IDs from topics array
    const topicIds = detail.topics?.map(t => t.topicId) || [];

    setFormData({
      matrixId: detail.matrixId,
      topicIds: topicIds, // Changed from single topicId to array
      levelId: detail.levelId,
      questionTypeId: questionTypeId,
      skillId: detail.skillId || undefined,
      quantity: detail.quantity,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMatrixDetail(id);
      notify.success('Xóa chi tiết ma trận thành công');
      // Refresh all details for total calculation
      matrixDetailService.searchMatrixDetails({
        matrixId: matrix.id,
        page: 0,
        size: 1000,
        sort: 'id,asc',
      }).then((data) => {
        setAllDetailsForTotal(data.data || []);
      });
      // Refresh data with proper filter for this matrix
      handleRefresh();
    } catch (err) {
      console.error('Error deleting matrix detail:', err);
      notify.error(err instanceof Error ? err.message : 'Không thể xóa chi tiết ma trận');
    }
  };

  // Handle batch submit for creating multiple details at once
  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate batch form
    if (!batchFormData.skillId || batchFormData.skillId === 0) {
      notify.error('Vui lòng chọn kỹ năng');
      return;
    }

    if (batchFormData.selectedTopicIds.length === 0) {
      notify.error('Vui lòng chọn ít nhất một chủ đề');
      return;
    }

    // Check if at least one quantity is entered
    const hasQuantity = Object.values(batchFormData.quantities).some(qty => qty > 0);
    if (!hasQuantity) {
      notify.error('Vui lòng nhập ít nhất một số lượng câu hỏi');
      return;
    }

    // Determine available question types based on skill
    const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
    const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || 
                           selectedSkill?.name?.toLowerCase().includes('writing') || 
                           batchFormData.skillId === 2;

    let availableQuestionTypes = QUESTION_TYPE_DETAILS.filter((qt) => qt.isActive && !qt.isDeleted);
    if (isWritingSkill) {
      // For "Viết" skill, only allow "Tự luận"
      availableQuestionTypes = QUESTION_TYPE_DETAILS.filter(
        (qt) =>
          qt.isActive &&
          !qt.isDeleted &&
          ((qt.displayName || qt.name).toLowerCase().includes('tự luận') ||
           (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
           (qt.displayName || qt.name).toLowerCase().includes('essay'))
      );
    }

    // Build list of details to create
    const detailsToCreate: MatrixDetailRequest[] = [];
    let totalNewQuestions = 0;

    // Create one detail per level + questionType combination, with all selected topics
    for (const level of levels.filter(l => !l.isDeleted && l.isActive)) {
      for (const questionType of availableQuestionTypes) {
        const key = `${level.id}-${questionType.id}`;
        const quantity = batchFormData.quantities[key] || 0;

        if (quantity > 0) {
          // Check for duplicate (same skill + level + questionType with overlapping topics)
          const existingDetail = matrixDetails.find(
            (detail) =>
              detail.skillId === batchFormData.skillId &&
              detail.levelId === level.id &&
              detail.questionTypeId === questionType.id &&
              detail.topics?.some(t => batchFormData.selectedTopicIds.includes(t.topicId))
          );

          if (existingDetail) {
            const overlappingTopics = existingDetail.topics?.filter(t =>
              batchFormData.selectedTopicIds.includes(t.topicId)
            ).map(t => t.topicName).join(', ');

            notify.error(
              `Đã tồn tại chi tiết với:\n\n` +
              `- Kỹ năng: ${selectedSkill?.name || 'N/A'}\n` +
              `- Chủ đề: ${overlappingTopics}\n` +
              `- Mức độ: ${level.name || 'N/A'}\n` +
              `- Loại câu hỏi: ${questionType.displayName || questionType.name || 'N/A'}\n\n` +
              `Vui lòng chỉnh sửa chi tiết hiện có thay vì tạo mới.`
            );
            return;
          }

          detailsToCreate.push({
            matrixId: matrix.id,
            topicIds: batchFormData.selectedTopicIds, // All selected topics in one detail
            levelId: level.id,
            questionTypeId: questionType.id || null,
            skillId: batchFormData.skillId || null,
            quantity: quantity,
          });

          totalNewQuestions += quantity;
        }
      }
    }

    // Check if total questions exceed matrix limit
    const newTotal = totalQuestions + totalNewQuestions;
    if (newTotal > matrix.totalQuestions) {
      const remaining = matrix.totalQuestions - totalQuestions;
      notify.error(
        `Số lượng câu hỏi vượt quá giới hạn!\n\n` +
        `Tổng câu hỏi trong ma trận: ${matrix.totalQuestions}\n` +
        `Đã phân bổ: ${totalQuestions}\n` +
        `Bạn đang thêm: ${totalNewQuestions}\n` +
        `Tổng sau khi thêm: ${newTotal}\n` +
        `Còn lại: ${remaining}\n\n` +
        `Bạn chỉ có thể thêm tối đa ${remaining} câu.`
      );
      return;
    }

    if (detailsToCreate.length === 0) {
      notify.error('Không có chi tiết nào để tạo');
      return;
    }

    setSubmitting(true);
    try {
      let successCount = 0;
      let errorCount = 0;

      // Create all details sequentially
      for (const detail of detailsToCreate) {
        try {
          const created = await createMatrixDetail(detail);
          if (created) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (err) {
          console.error('Error creating matrix detail:', err);
          errorCount++;
        }
      }

      if (successCount > 0) {
        notify.success(`Đã tạo thành công ${successCount} chi tiết${errorCount > 0 ? ` (${errorCount} lỗi)` : ''}`);
        // Close form
        setIsFormOpen(false);
        setBatchFormData({
          skillId: 0,
          selectedTopicIds: [],
          quantities: {},
        });
        // Refresh all details for total calculation
        matrixDetailService.searchMatrixDetails({
          matrixId: matrix.id,
          page: 0,
          size: 1000,
          sort: 'id,asc',
        }).then((data) => {
          setAllDetailsForTotal(data.data || []);
        });
        // Refresh data
        handleRefresh();
        if (viewMode === 'matrix') {
          searchMatrixDetails({
            matrixId: matrix.id,
            page: 0,
            size: 1000,
            sort: 'id,asc',
          });
        }
      } else {
        notify.error('Không thể tạo chi tiết ma trận. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Error submitting batch matrix details:', err);
      notify.error(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle single detail submit (for edit mode)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.topicIds || formData.topicIds.length === 0) {
      notify.error('Vui lòng chọn ít nhất một chủ đề');
      return;
    }

    if (!formData.questionTypeId || formData.questionTypeId === 0) {
      notify.error('Vui lòng chọn loại câu hỏi');
      return;
    }

    if (!formData.skillId || formData.skillId === 0) {
      notify.error('Vui lòng chọn kỹ năng');
      return;
    }

    if (formData.levelId === 0) {
      notify.error('Vui lòng chọn mức độ');
      return;
    }

    if (formData.quantity < 0) {
      notify.error('Số lượng phải lớn hơn hoặc bằng 0');
      return;
    }

    // Check for duplicate detail (same skillId + levelId + questionTypeId with overlapping topics)
    // Skip check if editing the same detail
    const existingDetail = matrixDetails.find(
      (detail) =>
        detail.skillId === formData.skillId &&
        detail.levelId === formData.levelId &&
        detail.questionTypeId === formData.questionTypeId &&
        detail.topics?.some(t => formData.topicIds.includes(t.topicId)) &&
        (formMode === 'create' || detail.id !== editingDetail?.id) // If editing, exclude current detail
    );

    if (existingDetail) {
      const overlappingTopics = existingDetail.topics
        ?.filter(t => formData.topicIds.includes(t.topicId))
        .map(t => t.topicName)
        .join(', ');

      notify.error(
        `Đã tồn tại chi tiết với:\n\n` +
        `- Kỹ năng: ${skills.find((s: any) => s.id === formData.skillId)?.name || 'N/A'}\n` +
        `- Chủ đề: ${overlappingTopics}\n` +
        `- Mức độ: ${levels.find((l: any) => l.id === formData.levelId)?.name || 'N/A'}\n` +
        `- Loại câu hỏi: ${QUESTION_TYPE_DETAILS.find((qt) => qt.id === formData.questionTypeId)?.displayName || QUESTION_TYPE_DETAILS.find((qt) => qt.id === formData.questionTypeId)?.name || 'N/A'}\n\n` +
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
      notify.error(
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
        topicIds: formData.topicIds, // Changed from single topicId to array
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
        setFormData({ matrixId: matrix.id, topicIds: [], levelId: 0, quantity: 0 });

        // Refresh all details for total calculation
        matrixDetailService.searchMatrixDetails({
          matrixId: matrix.id,
          page: 0,
          size: 1000,
          sort: 'id,asc',
        }).then((data) => {
          setAllDetailsForTotal(data.data || []);
        });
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
      notify.error(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const getTopicName = (topicId: number | null | undefined) => {
    if (!topicId) return 'N/A';
    const topic = topics.find(t => t.id === topicId);
    return topic ? (topic as any).topicName : `ID: ${topicId}`;
  };

  const getLevelName = (levelId: number) => {
    const level = levels.find(l => l.id === levelId);
    return level ? level.name : `ID: ${levelId}`;
  };

  const getQuestionTypeDetailById = (id: number | undefined | null) =>
    typeof id === 'number' ? QUESTION_TYPE_DETAILS.find((qt) => qt.id === id) : undefined;

  const getQuestionTypeDetailByName = (value: string | undefined | null) => {
    if (!value) return undefined;
    const upper = value.toUpperCase();
    return QUESTION_TYPE_DETAILS.find((qt) => (qt.name || '').toUpperCase() === upper);
  };

  const getSkillName = (skillId: number | null | undefined) => {
    if (!skillId) return '-';
    const skill = skills.find(s => s.id === skillId);
    return skill ? skill.name : `ID: ${skillId}`;
  };

  const getQuestionTypeName = (questionTypeId: number | null | undefined) => {
    if (!questionTypeId) return '-';
    const qt = getQuestionTypeDetailById(questionTypeId);
    return qt ? (qt.displayName || qt.name) : `ID: ${questionTypeId}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="relative bg-white rounded-lg shadow-xl transform transition-all w-full max-w-[95vw] max-h-[90vh] overflow-hidden">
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
                    onClick={() => {
                      if (!isAllQuestionsAllocated) {
                        notify.error(`Chưa phân bổ đủ câu hỏi! Đã phân bổ: ${totalQuestions}/${matrix.totalQuestions}. Vui lòng phân bổ đủ ${matrix.totalQuestions} câu trước khi xem ma trận.`);
                        return;
                      }
                      setViewMode('matrix');
                    }}
                    disabled={!isAllQuestionsAllocated}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                      viewMode === 'matrix' && isAllQuestionsAllocated
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    } ${
                      !isAllQuestionsAllocated
                        ? 'opacity-50 cursor-not-allowed pointer-events-none'
                        : ''
                    }`}
                    title={!isAllQuestionsAllocated ? `Chưa phân bổ đủ câu hỏi (${totalQuestions}/${matrix.totalQuestions})` : ''}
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
                      {QUESTION_TYPE_DETAILS
                        .filter((qt) => qt.isActive && !qt.isDeleted)
                        .map((qt) => (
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
            {viewMode === 'matrix' && isAllQuestionsAllocated ? (
              // Matrix Table View - Only show if all questions are allocated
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
                    questionTypes={QUESTION_TYPE_DETAILS}
                    topics={topics}
                  />
                </div>
              )
            ) : viewMode === 'matrix' && !isAllQuestionsAllocated ? (
              // Show warning if trying to view matrix without all questions allocated
                <div className="p-12 text-center text-gray-500">
                  <p className="text-lg font-medium mb-2 text-red-600">Chưa thể xem ma trận</p>
                  <p className="text-sm mb-4">
                    Số câu đã phân bổ ({totalQuestions}) chưa bằng tổng số câu trong ma trận ({matrix.totalQuestions}).
                  </p>
                  <p className="text-sm text-gray-600">
                    Vui lòng phân bổ đủ {matrix.totalQuestions} câu trước khi xem ma trận để đảm bảo phần trăm hiển thị chính xác.
                  </p>
                  <Button
                    onClick={() => setViewMode('list')}
                    className="mt-4"
                    variant="outline"
                  >
                    Quay lại danh sách
                  </Button>
                </div>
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
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {detail.topics && detail.topics.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {detail.topics.map((topic) => (
                                    <span key={topic.topicId} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                                      {topic.topicName}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                'N/A'
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {
                                detail.questionTypeName ??
                                (getQuestionTypeDetailById(detail.questionTypeId)?.displayName ?? 'N/A')
                              }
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
                                variant={currentPage === pageNum ? 'primary' : 'outline'}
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
              <div className={`bg-white rounded-lg shadow-xl w-full ${formMode === 'create' ? 'max-w-5xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}>
                <form onSubmit={formMode === 'create' ? handleBatchSubmit : handleSubmit}>
                  {/* Form Header */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900">
                      {formMode === 'create' ? 'Thêm chi tiết ma trận (nhiều topic)' : 'Chỉnh sửa chi tiết'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="text-gray-400 hover:text-gray-500"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Form Body - Conditional rendering based on formMode */}
                  {formMode === 'create' ? (
                    /* Batch Form for Create */
                    <div className="px-4 py-3 space-y-3">
                      {/* Skill Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Kỹ năng <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={batchFormData.skillId || 0}
                          onChange={(e) => {
                            const newSkillId = Number(e.target.value);
                            setBatchFormData({
                              ...batchFormData,
                              skillId: newSkillId,
                              quantities: {}, // Clear quantities when skill changes
                            });
                          }}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                        {(() => {
                          const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                          const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || 
                                                 selectedSkill?.name?.toLowerCase().includes('writing') || 
                                                 batchFormData.skillId === 2;
                          
                          if (isWritingSkill) {
                            return (
                              <p className="mt-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                ℹ️ Kỹ năng "Viết" chỉ hỗ trợ loại câu hỏi "Tự luận"
                              </p>
                            );
                          }
                          return null;
                        })()}
                      </div>

                      {/* Topic Selection (Multiple) */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Chủ đề <span className="text-red-500">*</span> (Chọn nhiều)
                        </label>
                        <div className="border border-gray-300 rounded-md p-2 max-h-32 overflow-y-auto bg-gray-50">
                          {topics.filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId)).length === 0 ? (
                            <p className="text-sm text-gray-500">Không có chủ đề nào</p>
                          ) : (
                            <div className="grid grid-cols-3 gap-1.5">
                              {topics
                                .filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId))
                                .map((topic: any) => (
                                  <label key={topic.id} className="flex items-center space-x-1.5 cursor-pointer hover:bg-white p-1.5 rounded border border-transparent hover:border-blue-200 transition-all">
                                    <input
                                      type="checkbox"
                                      checked={batchFormData.selectedTopicIds.includes(topic.id)}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setBatchFormData({
                                            ...batchFormData,
                                            selectedTopicIds: [...batchFormData.selectedTopicIds, topic.id],
                                          });
                                        } else {
                                          setBatchFormData({
                                            ...batchFormData,
                                            selectedTopicIds: batchFormData.selectedTopicIds.filter(id => id !== topic.id),
                                          });
                                        }
                                      }}
                                      className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 flex-shrink-0"
                                    />
                                    <span className="text-xs text-gray-700 flex-1 leading-tight truncate" title={topic.topicName}>{topic.topicName}</span>
                                  </label>
                                ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Quantity Table by Level and Question Type (chung cho tất cả topics) */}
                      {batchFormData.skillId > 0 && batchFormData.selectedTopicIds.length > 0 && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                              Số lượng câu hỏi (chung cho {batchFormData.selectedTopicIds.length} topic)
                            </label>
                            <div className="bg-blue-50 border border-blue-200 rounded-md p-2 mb-2">
                              <p className="text-xs text-gray-600">
                                <span className="font-medium">📋 {batchFormData.selectedTopicIds.length} topic:</span>{' '}
                                {batchFormData.selectedTopicIds.map((topicId, idx) => {
                                  const topic = topics.find((t: any) => t.id === topicId);
                                  return (
                                    <span key={topicId}>
                                      {topic?.topicName || `Topic ${topicId}`}
                                      {idx < batchFormData.selectedTopicIds.length - 1 ? ', ' : ''}
                                    </span>
                                  );
                                })}
                              </p>
                            </div>
                            <div className="border border-gray-300 rounded-md overflow-hidden">
                              <table className="w-full border-collapse text-xs">
                                <thead className="bg-gray-100">
                                  <tr>
                                    <th rowSpan={2} className="border border-gray-300 px-2 py-2 text-xs font-semibold text-gray-700 w-28">
                                      Loại câu hỏi / Mức độ
                                    </th>
                                    {(() => {
                                      const activeLevels = levels.filter(l => !l.isDeleted && l.isActive);
                                      return activeLevels.map((level) => (
                                        <th key={level.id} colSpan={2} className="border border-gray-300 px-2 py-1.5 text-xs font-semibold text-gray-700 text-center bg-blue-50">
                                          {level.name}
                                        </th>
                                      ));
                                    })()}
                                  </tr>
                                  <tr>
                                    {(() => {
                                      const activeLevels = levels.filter(l => !l.isDeleted && l.isActive);
                                      const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                                      const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || 
                                                             selectedSkill?.name?.toLowerCase().includes('writing') || 
                                                             batchFormData.skillId === 2;
                                      
                                      return activeLevels.flatMap((level) => {
                                        if (isWritingSkill) {
                                          return [
                                            <th key={`${level.id}-tl`} className="border border-gray-300 px-1 py-1.5 text-xs font-medium text-gray-600 text-center bg-green-50">
                                              TL
                                            </th>,
                                            <th key={`${level.id}-empty`} className="border border-gray-300 px-1 py-1.5 text-xs font-medium text-gray-400 text-center bg-gray-100">
                                              -
                                            </th>
                                          ];
                                        }
                                        return [
                                          <th key={`${level.id}-tn`} className="border border-gray-300 px-1 py-1.5 text-xs font-medium text-gray-600 text-center bg-yellow-50">
                                            TN
                                          </th>,
                                          <th key={`${level.id}-tl`} className="border border-gray-300 px-1 py-1.5 text-xs font-medium text-gray-600 text-center bg-green-50">
                                            TL
                                          </th>
                                        ];
                                      });
                                    })()}
                                  </tr>
                                </thead>
                                <tbody>
                                  {(() => {
                                    const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                                    const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || 
                                                           selectedSkill?.name?.toLowerCase().includes('writing') || 
                                                           batchFormData.skillId === 2;

                                    const activeLevels = levels.filter(l => !l.isDeleted && l.isActive);

                                    // Nếu là kỹ năng Viết, chỉ có 1 row (Tự luận)
                                    // Nếu không, có 2 rows (Trắc nghiệm và Tự luận)
                                    const rows = [];
                                    
                                    if (isWritingSkill) {
                                      // Chỉ Tự luận
                                      const essayQuestionType = QUESTION_TYPE_DETAILS.find(
                                        (qt) =>
                                          qt.isActive &&
                                          !qt.isDeleted &&
                                          ((qt.displayName || qt.name).toLowerCase().includes('tự luận') ||
                                           (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
                                           (qt.displayName || qt.name).toLowerCase().includes('essay'))
                                      );
                                      
                                      if (essayQuestionType) {
                                        rows.push(
                                          <tr key="essay" className="hover:bg-gray-50">
                                            <td className="border border-gray-300 px-2 py-2 text-xs font-medium text-gray-700 bg-gray-50">
                                              {essayQuestionType.displayName || essayQuestionType.name}
                                            </td>
                                            {activeLevels.flatMap((level) => {
                                              const key = `${level.id}-${essayQuestionType.id}`;
                                              return [
                                                <td key={`${level.id}-tl`} className="border border-gray-300 px-0.5 py-0.5 bg-white">
                                                  <Input
                                                    type="number"
                                                    min={0}
                                                    value={batchFormData.quantities[key] || ''}
                                                    onChange={(e) => {
                                                      const value = e.target.value === '' ? 0 : Number(e.target.value);
                                                      setBatchFormData({
                                                        ...batchFormData,
                                                        quantities: {
                                                          ...batchFormData.quantities,
                                                          [key]: value >= 0 ? value : 0,
                                                        },
                                                      });
                                                    }}
                                                    className="w-full text-xs text-center py-1 px-0.5 border-gray-300 focus:ring-1 focus:ring-blue-500 rounded"
                                                    placeholder="0"
                                                  />
                                                </td>,
                                                <td key={`${level.id}-empty`} className="border border-gray-300 px-0.5 py-0.5 bg-gray-100">
                                                  <div className="text-center text-gray-400 text-xs">-</div>
                                                </td>
                                              ];
                                            })}
                                          </tr>
                                        );
                                      }
                                    } else {
                                      // Trắc nghiệm và Tự luận
                                      const multipleChoiceType = QUESTION_TYPE_DETAILS.find(
                                        (qt) =>
                                          qt.isActive &&
                                          !qt.isDeleted &&
                                          ((qt.displayName || qt.name).toLowerCase().includes('trắc nghiệm') ||
                                           (qt.displayName || qt.name).toLowerCase().includes('trac nghiem') ||
                                           (qt.displayName || qt.name).toLowerCase().includes('multiple'))
                                      );
                                      
                                      const essayQuestionType = QUESTION_TYPE_DETAILS.find(
                                        (qt) =>
                                          qt.isActive &&
                                          !qt.isDeleted &&
                                          ((qt.displayName || qt.name).toLowerCase().includes('tự luận') ||
                                           (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
                                           (qt.displayName || qt.name).toLowerCase().includes('essay'))
                                      );

                                      // Tạo 1 row cho tất cả
                                      rows.push(
                                        <tr key="all-types" className="hover:bg-gray-50">
                                          <td className="border border-gray-300 px-2 py-2 text-xs font-medium text-gray-700 bg-gray-50">
                                            Câu hỏi
                                          </td>
                                          {activeLevels.flatMap((level) => {
                                            const mcKey = multipleChoiceType ? `${level.id}-${multipleChoiceType.id}` : '';
                                            const essayKey = essayQuestionType ? `${level.id}-${essayQuestionType.id}` : '';
                                            
                                            return [
                                              <td key={`${level.id}-tn`} className="border border-gray-300 px-0.5 py-0.5 bg-white">
                                                <Input
                                                  type="number"
                                                  min={0}
                                                  value={batchFormData.quantities[mcKey] || ''}
                                                  onChange={(e) => {
                                                    if (!multipleChoiceType) return;
                                                    const value = e.target.value === '' ? 0 : Number(e.target.value);
                                                    setBatchFormData({
                                                      ...batchFormData,
                                                      quantities: {
                                                        ...batchFormData.quantities,
                                                        [mcKey]: value >= 0 ? value : 0,
                                                      },
                                                    });
                                                  }}
                                                  className="w-full text-xs text-center py-1 px-0.5 border-gray-300 focus:ring-1 focus:ring-blue-500 rounded"
                                                  placeholder="0"
                                                />
                                              </td>,
                                              <td key={`${level.id}-tl`} className="border border-gray-300 px-0.5 py-0.5 bg-white">
                                                <Input
                                                  type="number"
                                                  min={0}
                                                  value={batchFormData.quantities[essayKey] || ''}
                                                  onChange={(e) => {
                                                    if (!essayQuestionType) return;
                                                    const value = e.target.value === '' ? 0 : Number(e.target.value);
                                                    setBatchFormData({
                                                      ...batchFormData,
                                                      quantities: {
                                                        ...batchFormData.quantities,
                                                        [essayKey]: value >= 0 ? value : 0,
                                                      },
                                                    });
                                                  }}
                                                  className="w-full text-xs text-center py-1 px-0.5 border-gray-300 focus:ring-1 focus:ring-blue-500 rounded"
                                                  placeholder="0"
                                                />
                                              </td>
                                            ];
                                          })}
                                        </tr>
                                      );
                                    }
                                    
                                    return rows;
                                  })()}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Summary */}
                          <div className="bg-blue-50 border border-blue-200 rounded-md p-2">
                            <p className="text-xs text-gray-700">
                              <span className="font-semibold text-blue-700">Tổng số chi tiết sẽ tạo:</span>{' '}
                              {(() => {
                                const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                                const isWritingSkill = selectedSkill?.name?.toLowerCase().includes('viết') || 
                                                       selectedSkill?.name?.toLowerCase().includes('writing') || 
                                                       batchFormData.skillId === 2;

                                let availableQuestionTypes = QUESTION_TYPE_DETAILS.filter((qt) => qt.isActive && !qt.isDeleted);
                                if (isWritingSkill) {
                                  availableQuestionTypes = QUESTION_TYPE_DETAILS.filter(
                                    (qt) =>
                                      qt.isActive &&
                                      !qt.isDeleted &&
                                      ((qt.displayName || qt.name).toLowerCase().includes('tự luận') ||
                                       (qt.displayName || qt.name).toLowerCase().includes('tu luan') ||
                                       (qt.displayName || qt.name).toLowerCase().includes('essay'))
                                  );
                                }

                                let totalDetails = 0;
                                let totalQuestions = 0;
                                const activeLevels = levels.filter(l => !l.isDeleted && l.isActive);
                                
                                for (const level of activeLevels) {
                                  for (const questionType of availableQuestionTypes) {
                                    const key = `${level.id}-${questionType.id}`;
                                    const quantity = batchFormData.quantities[key] || 0;
                                    if (quantity > 0) {
                                      totalDetails++;
                                      totalQuestions += quantity;
                                    }
                                  }
                                }

                                return (
                                  <>
                                    Tổng số chi tiết: {totalDetails} bản ghi (mỗi chi tiết chứa {batchFormData.selectedTopicIds.length} topic),
                                    {' '}Tổng số câu hỏi: {totalQuestions}
                                  </>
                                );
                              })()}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    /* Simple Form for Edit */
                    <div className="px-4 py-3 space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Chủ đề <span className="text-red-500">*</span> (Chọn nhiều)
                      </label>
                      <div className="border border-gray-300 rounded-lg p-2.5 max-h-40 overflow-y-auto bg-gray-50">
                        {topics.filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId)).length === 0 ? (
                          <p className="text-sm text-gray-500">Không có chủ đề nào</p>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {topics
                              .filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId))
                              .map((topic: any) => (
                                <label key={topic.id} className="flex items-center space-x-2 cursor-pointer hover:bg-white p-2 rounded-md border border-transparent hover:border-gray-200 transition-colors">
                                  <input
                                    type="checkbox"
                                    checked={formData.topicIds.includes(topic.id)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setFormData({
                                          ...formData,
                                          topicIds: [...formData.topicIds, topic.id],
                                        });
                                      } else {
                                        setFormData({
                                          ...formData,
                                          topicIds: formData.topicIds.filter(id => id !== topic.id),
                                        });
                                      }
                                    }}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                  />
                                  <span className="text-sm text-gray-700 flex-1">{topic.topicName}</span>
                                </label>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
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
                            const essayQuestionType = QUESTION_TYPE_DETAILS.find(
                              (qt) => 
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
                            const essayQuestionTypes = QUESTION_TYPE_DETAILS.filter(
                              (qt) => 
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
                          return QUESTION_TYPE_DETAILS
                            .filter((qt) => qt.isActive && !qt.isDeleted)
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
                  </div>
                  )}
                  
                  {/* Footer */}
                  <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex justify-end gap-2 sticky bottom-0">
                    <Button variant="ghost" onClick={() => setIsFormOpen(false)} disabled={submitting} size="sm" className="px-4">
                      Hủy
                    </Button>
                    <Button type="submit" disabled={submitting} size="sm" className="px-6">
                      {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo chi tiết' : 'Lưu'}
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
