import { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, X, Filter, BookOpen, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useTopics } from '../../../hooks/useTopics';
import { useGrades } from '../../../hooks/useGrades';
import { useCurriculums } from '../../../hooks/useCurriculums';
import { LessonManagementModal } from '../../../components/feature/lesson/LessonManagementModal';
import { PendingQuestionsModal } from '../../../components/feature/topic/PendingQuestionsModal';
import type { TopicResponse, TopicRequest, CurriculumSemesterResponse } from '../../../types';

interface TopicForm extends TopicRequest {
  id?: number;
}

export const TopicManagement = () => {
  const {
    topics,
    isLoading,
    error,
    fetchTopics,
    createTopic,
    updateTopic,
    deleteTopic,
    clearError,
  } = useTopics();

  const { grades, fetchGrades } = useGrades();
  const { curriculums, fetchCurriculumsByGradeId } = useCurriculums();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingTopic, setEditingTopic] = useState<TopicResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<TopicForm>({
    gradeId: 0,
    curriculumSemesterId: 0,
    topicName: '',
    topicOrder: null,
    description: '',
  });

  // Filter states
  const [filterGradeId, setFilterGradeId] = useState<number>(0);
  const [filterSemesterId, setFilterSemesterId] = useState<number>(0);

  // Available semesters based on selected curriculum
  const [availableSemesters, setAvailableSemesters] = useState<CurriculumSemesterResponse[]>([]);

  // Lesson management modal
  const [selectedTopicForLessons, setSelectedTopicForLessons] = useState<TopicResponse | null>(null);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);

  // Pending questions modal
  const [selectedTopicForPendingQuestions, setSelectedTopicForPendingQuestions] = useState<TopicResponse | null>(null);
  const [isPendingQuestionsModalOpen, setIsPendingQuestionsModalOpen] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchTopics();
    fetchGrades();
  }, [fetchTopics, fetchGrades]);

  // Fetch curriculums when grade changes in filter
  useEffect(() => {
    if (filterGradeId > 0) {
      fetchCurriculumsByGradeId(filterGradeId);
    }
  }, [filterGradeId, fetchCurriculumsByGradeId]);

  // Fetch curriculums when grade changes in form
  useEffect(() => {
    if (formData.gradeId > 0) {
      fetchCurriculumsByGradeId(formData.gradeId);
    }
  }, [formData.gradeId, fetchCurriculumsByGradeId]);

  // Update available semesters when curriculums change
  useEffect(() => {
    const allSemesters: CurriculumSemesterResponse[] = [];
    curriculums.forEach(curriculum => {
      if (curriculum.semesters) {
        allSemesters.push(...curriculum.semesters);
      }
    });
    setAvailableSemesters(allSemesters);
  }, [curriculums]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingTopic(null);
    setFormData({
      gradeId: 0,
      curriculumSemesterId: 0,
      topicName: '',
      topicOrder: null,
      description: '',
    });
    setIsFormOpen(true);
  };

  const handleEdit = (topic: TopicResponse) => {
    setFormMode('edit');
    setEditingTopic(topic);
    setFormData({
      gradeId: topic.gradeId,
      curriculumSemesterId: topic.curriculumSemesterId,
      topicName: topic.topicName,
      topicOrder: topic.topicOrder,
      description: topic.description || '',
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa chủ đề này?')) {
      try {
        await deleteTopic(id);
      } catch (err) {
        console.error('Error deleting topic:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa chủ đề');
      }
    }
  };

  // Filtered topics based on current filters
  const filteredTopics = useMemo(() => {
    return topics.filter(topic => {
      if (filterGradeId > 0 && topic.gradeId !== filterGradeId) {
        return false;
      }
      if (filterSemesterId > 0 && topic.curriculumSemesterId !== filterSemesterId) {
        return false;
      }
      return true;
    });
  }, [topics, filterGradeId, filterSemesterId]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredTopics.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTopics = filteredTopics.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterGradeId, filterSemesterId]);

  const handleFilter = () => {
    fetchTopics(filterGradeId > 0 ? filterGradeId : undefined, filterSemesterId > 0 ? filterSemesterId : undefined);
    setCurrentPage(1);
  };

  const handleClearFilter = () => {
    setFilterGradeId(0);
    setFilterSemesterId(0);
    setCurrentPage(1);
    fetchTopics();
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  const handleManageLessons = (topic: TopicResponse) => {
    setSelectedTopicForLessons(topic);
    setIsLessonModalOpen(true);
  };

  const handleCloseLessonModal = () => {
    setIsLessonModalOpen(false);
    setSelectedTopicForLessons(null);
  };

  const handleViewPendingQuestions = (topic: TopicResponse) => {
    setSelectedTopicForPendingQuestions(topic);
    setIsPendingQuestionsModalOpen(true);
  };

  const handleClosePendingQuestionsModal = () => {
    setIsPendingQuestionsModalOpen(false);
    setSelectedTopicForPendingQuestions(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.topicName.trim()) {
      alert('Vui lòng nhập tên chủ đề');
      return;
    }

    if (formData.gradeId === 0) {
      alert('Vui lòng chọn khối lớp');
      return;
    }

    if (formData.curriculumSemesterId === 0) {
      alert('Vui lòng chọn học kỳ');
      return;
    }

    setSubmitting(true);
    try {
      const requestData: TopicRequest = {
        gradeId: formData.gradeId,
        curriculumSemesterId: formData.curriculumSemesterId,
        topicName: formData.topicName.trim(),
        topicOrder: formData.topicOrder || null,
        description: formData.description?.trim() || null,
      };

      if (formMode === 'create') {
        const created = await createTopic(requestData);
        if (created) {
          setIsFormOpen(false);
          setEditingTopic(null);
          setFormData({
            gradeId: 0,
            curriculumSemesterId: 0,
            topicName: '',
            topicOrder: null,
            description: ''
          });
        }
      } else if (editingTopic) {
        const updated = await updateTopic(editingTopic.id, requestData);
        if (updated) {
          setIsFormOpen(false);
          setEditingTopic(null);
          setFormData({
            gradeId: 0,
            curriculumSemesterId: 0,
            topicName: '',
            topicOrder: null,
            description: ''
          });
        }
      }
    } catch (err) {
      console.error('Error submitting topic:', err);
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý chủ đề</h1>
          <p className="text-gray-600 mt-2">Quản lý danh sách chủ đề học tập</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => fetchTopics()}
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Làm mới
          </Button>
          <Button
            variant="primary"
            onClick={handleCreate}
          >
            <Plus className="w-4 h-4 mr-2" />
            Thêm chủ đề
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-700 hover:text-red-900">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khối lớp
              </label>
              <select
                value={filterGradeId}
                onChange={(e) => setFilterGradeId(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={0}>Tất cả khối</option>
                {grades.map((grade) => (
                  <option key={grade.gradeId} value={grade.gradeId}>
                    {grade.gradeName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Học kỳ
              </label>
              <select
                value={filterSemesterId}
                onChange={(e) => setFilterSemesterId(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={filterGradeId === 0}
              >
                <option value={0}>Tất cả học kỳ</option>
                {availableSemesters.map((semester) => (
                  <option key={semester.id} value={semester.id}>
                    {semester.semesterName} (HK{semester.semesterNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <Button variant="primary" onClick={handleFilter} className="flex-1">
                Lọc
              </Button>
              <Button variant="outline" onClick={handleClearFilter}>
                Xóa lọc
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Topics Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  STT
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tên chủ đề
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Khối lớp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Học kỳ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thứ tự
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bài học
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    Đang tải...
                  </td>
                </tr>
              ) : filteredTopics.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    {topics.length === 0 ? 'Không có chủ đề nào' : 'Không tìm thấy chủ đề phù hợp với bộ lọc'}
                  </td>
                </tr>
              ) : (
                paginatedTopics.map((topic, index) => (
                  <tr key={topic.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="font-medium">{topic.topicName}</div>
                      {topic.description && (
                        <div className="text-gray-500 text-xs mt-1 line-clamp-2">
                          {topic.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {topic.gradeName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>{topic.semesterName}</div>
                      <div className="text-gray-500 text-xs">HK{topic.semesterNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {topic.topicOrder || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <button
                        onClick={() => handleManageLessons(topic)}
                        className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors"
                        title="Quản lý bài học"
                      >
                        <BookOpen className="w-3 h-3 mr-1" />
                        {topic.totalLessons} bài học
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleViewPendingQuestions(topic)}
                          className="text-amber-600 hover:text-amber-900 p-1"
                          title="Xem câu hỏi chờ duyệt"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(topic)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Chỉnh sửa"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(topic.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredTopics.length)} trong tổng số {filteredTopics.length}
              </span>
              <select
                value={itemsPerPage}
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
                disabled={currentPage === 1}
                className="flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Trước
              </Button>

              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage < 3) {
                    pageNum = i + 1;
                  } else if (currentPage > totalPages - 3) {
                    pageNum = totalPages - 4 + i;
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
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="flex items-center gap-1"
              >
                Sau
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {formMode === 'create' ? 'Thêm chủ đề mới' : 'Chỉnh sửa chủ đề'}
              </h2>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Khối lớp <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gradeId}
                  onChange={(e) => setFormData({ ...formData, gradeId: Number(e.target.value), curriculumSemesterId: 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={0}>Chọn khối lớp</option>
                  {grades.map((grade) => (
                    <option key={grade.gradeId} value={grade.gradeId}>
                      {grade.gradeName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Học kỳ <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.curriculumSemesterId}
                  onChange={(e) => setFormData({ ...formData, curriculumSemesterId: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={formData.gradeId === 0}
                >
                  <option value={0}>Chọn học kỳ</option>
                  {availableSemesters.map((semester) => (
                    <option key={semester.id} value={semester.id}>
                      {semester.semesterName} (HK{semester.semesterNumber})
                    </option>
                  ))}
                </select>
                {formData.gradeId === 0 && (
                  <p className="text-xs text-gray-500 mt-1">Vui lòng chọn khối lớp trước</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên chủ đề <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.topicName}
                  onChange={(e) => setFormData({ ...formData, topicName: e.target.value })}
                  placeholder="Nhập tên chủ đề"
                  maxLength={255}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thứ tự
                </label>
                <Input
                  type="number"
                  value={formData.topicOrder || ''}
                  onChange={(e) => setFormData({ ...formData, topicOrder: e.target.value ? Number(e.target.value) : null })}
                  placeholder="Nhập thứ tự (tùy chọn)"
                  min={1}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả
                </label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Nhập mô tả (tùy chọn)"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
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
                  variant="primary"
                  disabled={submitting}
                >
                  {submitting ? 'Đang xử lý...' : formMode === 'create' ? 'Tạo mới' : 'Cập nhật'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Management Modal */}
      {isLessonModalOpen && selectedTopicForLessons && (
        <LessonManagementModal
          topic={selectedTopicForLessons}
          onClose={handleCloseLessonModal}
        />
      )}

      {/* Pending Questions Modal */}
      {isPendingQuestionsModalOpen && selectedTopicForPendingQuestions && (
        <PendingQuestionsModal
          topic={selectedTopicForPendingQuestions}
          onClose={handleClosePendingQuestionsModal}
        />
      )}
    </div>
  );
};

