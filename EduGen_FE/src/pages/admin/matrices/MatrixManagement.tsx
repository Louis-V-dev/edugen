import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, X, FileText, Search, ChevronLeft, ChevronRight } from 'lucide-react';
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
            onClick={handleRefresh}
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

