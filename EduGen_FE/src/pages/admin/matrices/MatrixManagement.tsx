import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCcw, Edit, Trash2, X, FileText, Search, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useMatrices } from '../../../hooks/useMatrices';
import { useGrades } from '../../../hooks/useGrades';
import { ASSESSMENT_TYPES, getAssessmentTypeLabel } from '../../../constants/assessmentTypes';
import { MatrixExportButton } from '../../../components/feature/matrix/MatrixExportButton';
import { MatrixImportModal } from '../../../components/feature/matrix/MatrixImportModal';
import type { MatrixResponse, MatrixRequest, MatrixPercentageRequest } from '../../../types';

interface MatrixForm extends MatrixRequest {
  id?: number;
}

export const MatrixManagement = () => {
  const {
    matrices,
    pageData,
    isLoading,
    error,
    fetchMatrices,
    searchMatrices,
    createMatrix,
    updateMatrix,
    deleteMatrix,
    clearError,
  } = useMatrices();

  const { grades, fetchGrades } = useGrades();
  const navigate = useNavigate();

  const DEFAULT_ASSESSMENT_TYPE = 'FIFTEEN_MINUTE';
  const resolveAssessmentTypeValue = (value?: string | null, label?: string | null): string => {
    if (value) return value;
    if (!label) return DEFAULT_ASSESSMENT_TYPE;
    const match = ASSESSMENT_TYPES.find((option) => option.label === label);
    return match?.value ?? DEFAULT_ASSESSMENT_TYPE;
  };

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingMatrix, setEditingMatrix] = useState<MatrixResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [formData, setFormData] = useState<MatrixForm>({
    gradeId: 0,
    name: '',
    assessmentType: DEFAULT_ASSESSMENT_TYPE,
    totalQuestions: 0,
    percentage: null,
  });

  // State for percentage form
  const [percentageData, setPercentageData] = useState<MatrixPercentageRequest>({
    percentageReading: null,
    percentageWriting: null,
    percentageRecognition: null,
    percentageUnderstanding: null,
    percentageApplication: null,
    percentageHighApplication: null,
    percentageMultipleChoice: null,
    percentageEssay: null,
    totalScore: null,
  });

  // State to toggle percentage form
  const [showPercentageForm, setShowPercentageForm] = useState(false);

  // Search and pagination state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterGradeId, setFilterGradeId] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState('id,asc');

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  useEffect(() => {
    // Use search with pagination instead of fetchMatrices
    searchMatrices({
      keyword: searchKeyword,
      gradeId: filterGradeId,
      page: currentPage,
      size: pageSize,
      sort: sortBy,
    });
  }, [searchMatrices, searchKeyword, filterGradeId, currentPage, pageSize, sortBy]);

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    setCurrentPage(0); // Reset to first page on new search
  };

  const handleFilterGrade = (gradeId: number | undefined) => {
    setFilterGradeId(gradeId);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0); // Reset to first page on page size change
  };

  const handleRefresh = () => {
    searchMatrices({
      keyword: searchKeyword,
      gradeId: filterGradeId,
      page: currentPage,
      size: pageSize,
      sort: sortBy,
    });
  };

  const handleCreate = () => {
    setFormMode('create');
    setEditingMatrix(null);
    setFormData({
      gradeId: 0,
      name: '',
      assessmentType: DEFAULT_ASSESSMENT_TYPE,
      totalQuestions: 0,
      percentage: null,
    });
    setPercentageData({
      percentageReading: null,
      percentageWriting: null,
      percentageRecognition: null,
      percentageUnderstanding: null,
      percentageApplication: null,
      percentageHighApplication: null,
      percentageMultipleChoice: null,
      percentageEssay: null,
      totalScore: null,
    });
    setShowPercentageForm(false);
    setIsFormOpen(true);
  };

  const handleEdit = (matrix: MatrixResponse) => {
    setFormMode('edit');
    setEditingMatrix(matrix);
    setFormData({
      gradeId: matrix.gradeId,
      name: matrix.name,
      assessmentType: resolveAssessmentTypeValue(matrix.assessmentType, matrix.assessmentTypeLabel),
      totalQuestions: matrix.totalQuestions,
      percentage: matrix.percentage || null,
    });
    if (matrix.percentage) {
      setPercentageData({
        percentageReading: matrix.percentage.percentageReading || null,
        percentageWriting: matrix.percentage.percentageWriting || null,
        percentageRecognition: matrix.percentage.percentageRecognition || null,
        percentageUnderstanding: matrix.percentage.percentageUnderstanding || null,
        percentageApplication: matrix.percentage.percentageApplication || null,
        percentageHighApplication: matrix.percentage.percentageHighApplication || null,
        percentageMultipleChoice: matrix.percentage.percentageMultipleChoice || null,
        percentageEssay: matrix.percentage.percentageEssay || null,
        totalScore: matrix.percentage.totalScore || null,
      });
      setShowPercentageForm(true);
    } else {
      setPercentageData({
        percentageReading: null,
        percentageWriting: null,
        percentageRecognition: null,
        percentageUnderstanding: null,
        percentageApplication: null,
        percentageHighApplication: null,
        percentageMultipleChoice: null,
        percentageEssay: null,
        totalScore: null,
      });
      setShowPercentageForm(false);
    }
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
    navigate(`/admin/matrices/${matrix.id}`, { state: { matrix } });
  };

  // Validate percentage totals
  const validatePercentage = (percentage: MatrixPercentageRequest): boolean => {
    if (!percentage) return true; // Optional field

    // Validate tổng % theo Kỹ năng
    const totalSkill = (percentage.percentageReading || 0) + (percentage.percentageWriting || 0);
    if (Math.abs(totalSkill - 100) > 0.01) {
      alert(`Tổng tỉ lệ % theo Kỹ năng phải bằng 100%. Hiện tại: ${totalSkill.toFixed(2)}%`);
      return false;
    }

    // Validate tổng % theo Mức độ nhận thức
    const totalLevel =
      (percentage.percentageRecognition || 0) +
      (percentage.percentageUnderstanding || 0) +
      (percentage.percentageApplication || 0) +
      (percentage.percentageHighApplication || 0);
    if (Math.abs(totalLevel - 100) > 0.01) {
      alert(`Tổng tỉ lệ % theo Mức độ nhận thức phải bằng 100%. Hiện tại: ${totalLevel.toFixed(2)}%`);
      return false;
    }

    // Validate tổng % theo Loại câu hỏi
    const totalQuestionType = (percentage.percentageMultipleChoice || 0) + (percentage.percentageEssay || 0);
    if (Math.abs(totalQuestionType - 100) > 0.01) {
      alert(`Tổng tỉ lệ % theo Loại câu hỏi phải bằng 100%. Hiện tại: ${totalQuestionType.toFixed(2)}%`);
      return false;
    }

    return true;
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

    if (!formData.assessmentType) {
      alert('Vui lòng chọn loại bài kiểm tra');
      return;
    }

    if (formData.totalQuestions <= 0) {
      alert('Tổng số câu hỏi phải lớn hơn 0');
      return;
    }

    // Validate percentage nếu có
    let percentageToSend: MatrixPercentageRequest | null = null;
    if (showPercentageForm) {
      // Check if at least one field is filled
      const hasAnyValue = Object.values(percentageData).some(
        (value) => value !== null && value !== undefined && value !== 0
      );

      if (hasAnyValue) {
        if (!validatePercentage(percentageData)) {
          return;
        }
        percentageToSend = { ...percentageData };
      }
    }

    setSubmitting(true);
    try {
      const requestData: MatrixRequest = {
        gradeId: formData.gradeId,
        name: formData.name.trim(),
        assessmentType: formData.assessmentType,
        totalQuestions: formData.totalQuestions,
        percentage: percentageToSend,
      };

      if (formMode === 'create') {
        const created = await createMatrix(requestData);
        if (created) {
          setIsFormOpen(false);
          setEditingMatrix(null);
          setFormData({ gradeId: 0, name: '', totalQuestions: 0, percentage: null });
          setPercentageData({
            percentageReading: null,
            percentageWriting: null,
            percentageRecognition: null,
            percentageUnderstanding: null,
            percentageApplication: null,
            percentageHighApplication: null,
            percentageMultipleChoice: null,
            percentageEssay: null,
            totalScore: null,
          });
          setShowPercentageForm(false);
          setFormData({ gradeId: 0, name: '', assessmentType: DEFAULT_ASSESSMENT_TYPE, totalQuestions: 0 });
        }
      } else if (editingMatrix) {
        const updated = await updateMatrix(editingMatrix.id, requestData);
        if (updated) {
          setIsFormOpen(false);
          setEditingMatrix(null);
          setFormData({ gradeId: 0, name: '', assessmentType: DEFAULT_ASSESSMENT_TYPE, totalQuestions: 0, percentage: null });
          setPercentageData({
            percentageReading: null,
            percentageWriting: null,
            percentageRecognition: null,
            percentageUnderstanding: null,
            percentageApplication: null,
            percentageHighApplication: null,
            percentageMultipleChoice: null,
            percentageEssay: null,
            totalScore: null,
          });
          setShowPercentageForm(false);
        }
      }
    } catch (err) {
      console.error('Error submitting matrix:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate totals for display
  const calculateSkillTotal = () => {
    return (percentageData.percentageReading || 0) + (percentageData.percentageWriting || 0);
  };

  const calculateLevelTotal = () => {
    return (
      (percentageData.percentageRecognition || 0) +
      (percentageData.percentageUnderstanding || 0) +
      (percentageData.percentageApplication || 0) +
      (percentageData.percentageHighApplication || 0)
    );
  };

  const calculateQuestionTypeTotal = () => {
    return (percentageData.percentageMultipleChoice || 0) + (percentageData.percentageEssay || 0);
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
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            Nhập ma trận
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

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Tìm kiếm ma trận theo tên..."
                value={searchKeyword}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="w-full md:w-64">
            <select
              value={filterGradeId || ''}
              onChange={(e) => handleFilterGrade(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả khối lớp</option>
              {grades.filter(g => g.status === 'active').map(grade => (
                <option key={grade.gradeId} value={grade.gradeId}>
                  {grade.gradeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng ma trận</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {pageData?.totalElements || 0}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Hiển thị</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {matrices.length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng câu hỏi</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {matrices.reduce((sum, m) => sum + m.totalQuestions, 0)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Trang</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {pageData ? `${pageData.page + 1}/${pageData.totalPages}` : '0/0'}
          </div>
        </div>
      </div>

      {/* Matrix List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : matrices.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Chưa có ma trận nào</p>
            <p className="text-sm">Hãy tạo ma trận mới để bắt đầu.</p>
          </div>
        ) : (
          <>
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
                      Loại bài kiểm tra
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
                  {matrices.map((matrix, index) => (
                    <tr key={matrix.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {currentPage * pageSize + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {matrix.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getGradeName(matrix.gradeId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getAssessmentTypeLabel(matrix.assessmentType ?? matrix.assessmentTypeLabel)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {matrix.totalQuestions} câu
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <MatrixExportButton matrixId={matrix.id} matrixName={matrix.name} />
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

            {/* Pagination Controls */}
            {pageData && pageData.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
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

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsFormOpen(false)} />

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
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
                      Loại bài kiểm tra <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.assessmentType}
                      onChange={(e) => setFormData({ ...formData, assessmentType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      {ASSESSMENT_TYPES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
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

                  {/* Toggle để hiển thị form phần trăm */}
                  <div className="pt-4 border-t border-gray-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showPercentageForm}
                        onChange={(e) => setShowPercentageForm(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Thiết lập tỉ lệ phần trăm thủ công
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Nếu không chọn, hệ thống sẽ tự động tính phần trăm dựa trên số lượng câu hỏi đã phân bổ
                    </p>
                  </div>

                  {/* Form nhập phần trăm */}
                  {showPercentageForm && (
                    <div className="pt-4 border-t border-gray-200 space-y-4 bg-gray-50 p-4 rounded-lg">
                      <h4 className="text-sm font-semibold text-gray-900 mb-3">
                        Tỉ lệ phần trăm (Tổng phải bằng 100%)
                      </h4>

                      {/* Theo Kỹ năng */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-700">Theo Kỹ năng:</label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Đọc
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageReading || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageReading: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Viết
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageWriting || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageWriting: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                        </div>
                        <div className="text-xs text-gray-600">
                          Tổng: <span className={`font-semibold ${Math.abs(calculateSkillTotal() - 100) < 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                            {calculateSkillTotal().toFixed(2)}%
                          </span>
                        </div>
                      </div>

                      {/* Theo Mức độ nhận thức */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-700">Theo Mức độ nhận thức:</label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Nhận biết
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageRecognition || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageRecognition: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Thông hiểu
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageUnderstanding || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageUnderstanding: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Vận dụng
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageApplication || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageApplication: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Vận dụng cao
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageHighApplication || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageHighApplication: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                        </div>
                        <div className="text-xs text-gray-600">
                          Tổng: <span className={`font-semibold ${Math.abs(calculateLevelTotal() - 100) < 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                            {calculateLevelTotal().toFixed(2)}%
                          </span>
                        </div>
                      </div>

                      {/* Theo Loại câu hỏi */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-700">Theo Loại câu hỏi:</label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Trắc nghiệm
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageMultipleChoice || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageMultipleChoice: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              % Tự luận
                            </label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={percentageData.percentageEssay || ''}
                              onChange={(e) =>
                                setPercentageData({
                                  ...percentageData,
                                  percentageEssay: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="text-sm"
                              placeholder="0.0"
                            />
                          </div>
                        </div>
                        <div className="text-xs text-gray-600">
                          Tổng: <span className={`font-semibold ${Math.abs(calculateQuestionTypeTotal() - 100) < 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                            {calculateQuestionTypeTotal().toFixed(2)}%
                          </span>
                        </div>
                      </div>

                      {/* Tổng điểm */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Tổng điểm đề thi
                        </label>
                        <Input
                          type="number"
                          min={1}
                          value={percentageData.totalScore || ''}
                          onChange={(e) =>
                            setPercentageData({
                              ...percentageData,
                              totalScore: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="text-sm"
                          placeholder="VD: 10"
                        />
                      </div>
                    </div>
                  )}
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

      <MatrixImportModal
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          searchMatrices({
            keyword: searchKeyword,
            gradeId: filterGradeId,
            page: currentPage,
            size: pageSize,
            sort: sortBy,
          });
        }}
      />
    </div>
  );
};

