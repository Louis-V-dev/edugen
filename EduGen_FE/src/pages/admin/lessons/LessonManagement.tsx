import { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useLessons } from '../../../hooks/useLessons';
import { useGrades } from '../../../hooks/useGrades';
import type { Lesson, Grade } from '../../../types';
import type { LessonRequest } from '../../../services/lessonService';

interface LessonForm {
  gradeId: number | '';
  name: string;
  lessonNo: number | '';
}

export const LessonManagement = () => {
  const {
    lessons,
    isLoading,
    error,
    fetchLessons,
    createLesson,
    updateLesson,
    deleteLesson,
    restoreLesson,
    clearError,
  } = useLessons();

  const { grades: gradeResponses, isLoading: isGradesLoading, error: gradesError, fetchGrades, clearError: clearGradesError } = useGrades();

  // Chuyển đổi GradeResponse[] thành Grade[] để tương thích với component
  const grades: Grade[] = useMemo(() => {
    return gradeResponses
      .filter(grade => grade.status === 'active')
      .map(grade => ({
        id: grade.gradeId,
        name: grade.gradeName,
        displayOrder: grade.gradeLevel,
      }))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  }, [gradeResponses]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<LessonForm>({ gradeId: '', name: '', lessonNo: '' });
  const [gradeFilter, setGradeFilter] = useState<number | undefined>(undefined);
  
  // Frontend pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchLessons(gradeFilter ? { gradeId: gradeFilter } : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeFilter]);
  
  useEffect(() => {
    void fetchGrades();
  }, [fetchGrades]);
  
  // Reset to page 1 when grade filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [gradeFilter]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingLesson(null);
    setFormData({ gradeId: '', name: '', lessonNo: '' });
    setIsFormOpen(true);
  };

  const handleEdit = (lesson: Lesson) => {
    setFormMode('edit');
    setEditingLesson(lesson);
    setFormData({
      gradeId: lesson.gradeId || '',
      name: lesson.name || '',
      lessonNo: lesson.lessonNo || '',
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài học này?')) {
      try {
        await deleteLesson(id, gradeFilter ? { gradeId: gradeFilter } : undefined);
      } catch (err) {
        console.error('Error deleting lesson:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa bài học');
      }
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await restoreLesson(id, gradeFilter ? { gradeId: gradeFilter } : undefined);
    } catch (err) {
      console.error('Error restoring lesson:', err);
      alert(err instanceof Error ? err.message : 'Không thể khôi phục bài học');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.gradeId || !formData.name.trim()) {
      alert('Vui lòng nhập đầy đủ thông tin bắt buộc');
      return;
    }

    setSubmitting(true);
    try {
      const payload: LessonRequest = {
        gradeId: Number(formData.gradeId),
        name: formData.name.trim(),
        lessonNo: formData.lessonNo ? Number(formData.lessonNo) : null,
      };

      if (formMode === 'create') {
        await createLesson(payload, gradeFilter ? { gradeId: gradeFilter } : undefined);
        setIsFormOpen(false);
        setEditingLesson(null);
        setFormData({ gradeId: '', name: '', lessonNo: '' });
      } else if (editingLesson) {
        await updateLesson(editingLesson.id, payload, gradeFilter ? { gradeId: gradeFilter } : undefined);
        setIsFormOpen(false);
        setEditingLesson(null);
        setFormData({ gradeId: '', name: '', lessonNo: '' });
      }
    } catch (err) {
      console.error('Error submitting lesson:', err);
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý bài học</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các bài học trong từng khối lớp
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              fetchLessons(gradeFilter ? { gradeId: gradeFilter } : undefined);
              fetchGrades();
            }}
            disabled={isLoading || isGradesLoading}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading || isGradesLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            onClick={handleCreate}
            className="flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Thêm bài học
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {(error || gradesError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error || gradesError}</p>
          <Button
            variant="ghost"
            onClick={() => {
              clearError();
              clearGradesError();
            }}
            className="mt-2 text-sm"
          >
            Đóng
          </Button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng bài học</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{lessons.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Theo khối lớp</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {new Set(lessons.map(l => l.gradeId)).size}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Trang hiện tại</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {currentPage} / {Math.ceil(lessons.length / itemsPerPage) || 1}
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
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-end">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">Lọc theo khối lớp:</label>
            <select
              value={gradeFilter || ''}
              onChange={(e) => {
                const newGradeId = e.target.value ? Number(e.target.value) : undefined;
                setGradeFilter(newGradeId);
              }}
              className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả</option>
              {grades.map((grade) => (
                <option key={grade.id} value={grade.id}>
                  {grade.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Lesson List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {(isLoading || isGradesLoading) ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : (
          (() => {
            const filteredLessons = lessons.filter(lesson => !(lesson as any).isDeleted);
            const sortedLessons = filteredLessons.sort((a, b) => {
              // Sắp xếp theo gradeId, sau đó theo lessonNo
              if (a.gradeId !== b.gradeId) {
                return a.gradeId - b.gradeId;
              }
              return (a.lessonNo || 0) - (b.lessonNo || 0);
            });
            
            // Calculate pagination
            const startIndex = (currentPage - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage;
            const paginatedLessons = sortedLessons.slice(startIndex, endIndex);
            
            return filteredLessons.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg font-medium mb-2">Chưa có bài học nào</p>
                <p className="text-sm">Hãy tạo bài học mới để bắt đầu.</p>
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
                        Khối lớp
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tên bài học
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Số bài
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedLessons.map((lesson, index) => {
                        const grade = grades.find(g => g.id === lesson.gradeId);
                        return (
                          <tr 
                            key={lesson.id} 
                            className="hover:bg-gray-50"
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {startIndex + index + 1}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {grade?.name || `Khối ${lesson.gradeId}`}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {lesson.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {lesson.lessonNo || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2">
                                {(lesson as any).isDeleted ? (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRestore(lesson.id)}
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
                                      onClick={() => handleEdit(lesson)}
                                      className="text-blue-600 hover:text-blue-700"
                                      title="Chỉnh sửa"
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDelete(lesson.id)}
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
                        );
                      })}
                  </tbody>
                </table>
              </div>
            );
          })()
        )}
      </div>

      {/* Pagination */}
      {(() => {
        const totalItems = lessons.filter(lesson => !(lesson as any).isDeleted).length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        
        if (totalPages <= 1) return null;
        
        return (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <span className="text-sm text-gray-600">
              Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} / {totalItems} bài học
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={currentPage <= 1 || isLoading || isGradesLoading}
                onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
              >
                Trang trước
              </Button>
              <span className="px-3 py-1 bg-gray-100 rounded-lg text-sm">
                Trang {currentPage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={currentPage >= totalPages || isLoading || isGradesLoading}
                onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
              >
                Trang sau
              </Button>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="ml-2 px-2 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="10">10/trang</option>
                <option value="20">20/trang</option>
                <option value="50">50/trang</option>
                <option value="100">100/trang</option>
              </select>
            </div>
          </div>
        );
      })()}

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
                    {formMode === 'create' ? 'Thêm bài học mới' : 'Chỉnh sửa bài học'}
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
                      onChange={(e) => setFormData({ ...formData, gradeId: e.target.value ? Number(e.target.value) : '' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Chọn khối lớp</option>
                      {grades.map((grade) => (
                        <option key={grade.id} value={grade.id}>
                          {grade.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên bài học <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="VD: Bài 1: Giới thiệu..."
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số bài
                    </label>
                    <Input
                      type="number"
                      value={formData.lessonNo}
                      onChange={(e) => setFormData({ ...formData, lessonNo: e.target.value ? Number(e.target.value) : '' })}
                      placeholder="VD: 1, 2, 3..."
                      min="1"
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
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo bài học' : 'Cập nhật'}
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

