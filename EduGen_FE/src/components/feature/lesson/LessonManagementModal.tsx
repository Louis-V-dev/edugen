import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X, BookOpen } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { useLessons } from '../../../hooks/useLessons';
import type { LessonResponse, LessonRequest, TopicResponse } from '../../../types';

interface LessonManagementModalProps {
  topic: TopicResponse;
  onClose: () => void;
}

interface LessonForm extends LessonRequest {
  id?: number;
}

export const LessonManagementModal = ({ topic, onClose }: LessonManagementModalProps) => {
  const {
    lessons,
    isLoading,
    error,
    fetchLessons,
    createLesson,
    updateLesson,
    deleteLesson,
    clearError,
  } = useLessons();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingLesson, setEditingLesson] = useState<LessonResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<LessonForm>({
    gradeId: topic.gradeId,
    curriculumSemesterId: topic.curriculumSemesterId,
    topicId: topic.id,
    lessonName: '',
    lessonOrder: null,
    periodsAllocated: null,
  });

  useEffect(() => {
    const loadLessons = async () => {
      try {
        await fetchLessons();
      } catch (err) {
        console.error('Failed to load lessons:', err);
      }
    };
    loadLessons();
  }, [fetchLessons]);

  const topicLessons = Array.isArray(lessons)
    ? lessons.filter(lesson => lesson.topicId === topic.id)
    : [];

  const handleCreate = () => {
    setFormMode('create');
    setEditingLesson(null);
    setFormData({
      gradeId: topic.gradeId,
      curriculumSemesterId: topic.curriculumSemesterId,
      topicId: topic.id,
      lessonName: '',
      lessonOrder: null,
      periodsAllocated: null,
    });
    setIsFormOpen(true);
  };

  const handleEdit = (lesson: LessonResponse) => {
    setFormMode('edit');
    setEditingLesson(lesson);
    setFormData({
      gradeId: lesson.gradeId,
      curriculumSemesterId: lesson.curriculumSemesterId,
      topicId: lesson.topicId,
      lessonName: lesson.lessonName,
      lessonOrder: lesson.lessonOrder,
      periodsAllocated: lesson.periodsAllocated,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài học này?')) {
      try {
        await deleteLesson(id);
      } catch (err) {
        console.error('Error deleting lesson:', err);
        alert(err instanceof Error ? err.message : 'Không thể xóa bài học');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.lessonName.trim()) {
      alert('Vui lòng nhập tên bài học');
      return;
    }

    setSubmitting(true);
    try {
      const requestData: LessonRequest = {
        gradeId: formData.gradeId,
        curriculumSemesterId: formData.curriculumSemesterId,
        topicId: formData.topicId,
        lessonName: formData.lessonName.trim(),
        lessonOrder: formData.lessonOrder || null,
        periodsAllocated: formData.periodsAllocated || null,
      };

      if (formMode === 'create') {
        const success = await createLesson(requestData);
        if (success) {
          setIsFormOpen(false);
          setEditingLesson(null);
          setFormData({
            gradeId: topic.gradeId,
            curriculumSemesterId: topic.curriculumSemesterId,
            topicId: topic.id,
            lessonName: '',
            lessonOrder: null,
            periodsAllocated: null,
          });
        }
      } else if (editingLesson) {
        const success = await updateLesson(editingLesson.id, requestData);
        if (success) {
          setIsFormOpen(false);
          setEditingLesson(null);
          setFormData({
            gradeId: topic.gradeId,
            curriculumSemesterId: topic.curriculumSemesterId,
            topicId: topic.id,
            lessonName: '',
            lessonOrder: null,
            periodsAllocated: null,
          });
        }
      }
    } catch (err) {
      console.error('Error submitting lesson:', err);
      alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Quản lý bài học - {topic.topicName}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {topic.gradeName} - {topic.semesterName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
            <div>
              <p className="font-medium">Có lỗi xảy ra</p>
              <p className="text-sm">{error}</p>
              <p className="text-xs mt-1">Vui lòng kiểm tra kết nối backend hoặc thử lại sau</p>
            </div>
            <button onClick={clearError} className="text-red-700 hover:text-red-900">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Add Lesson Button */}
        <div className="px-6 py-4 border-b border-gray-200">
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Thêm bài học
          </Button>
        </div>

        {/* Lessons List */}
        <div className="p-6">
          {error && !isLoading ? (
            <div className="text-center py-8">
              <div className="text-red-500 mb-3">⚠️</div>
              <p className="text-gray-700 font-medium">Không thể tải danh sách bài học</p>
              <p className="text-gray-500 text-sm mt-2">Backend có thể chưa sẵn sàng hoặc API bị lỗi</p>
              <Button variant="outline" onClick={() => fetchLessons()} className="mt-4">
                Thử lại
              </Button>
            </div>
          ) : isLoading ? (
            <div className="text-center py-8 text-gray-500">Đang tải...</div>
          ) : topicLessons.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p>Chưa có bài học nào</p>
              <p className="text-xs mt-2">Click "Thêm bài học" để tạo bài học mới</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topicLessons
                .sort((a, b) => (a.lessonOrder || 0) - (b.lessonOrder || 0))
                .map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 flex justify-between items-center"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-500">
                          #{lesson.lessonOrder || index + 1}
                        </span>
                        <h3 className="font-medium text-gray-900">
                          {lesson.lessonName}
                        </h3>
                      </div>
                      {lesson.periodsAllocated && (
                        <p className="text-sm text-gray-500 mt-1">
                          Số tiết: {lesson.periodsAllocated}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(lesson)}
                        className="text-blue-600 hover:text-blue-900 p-2"
                        title="Chỉnh sửa"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(lesson.id)}
                        className="text-red-600 hover:text-red-900 p-2"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Create/Edit Lesson Form Modal */}
        {isFormOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {formMode === 'create' ? 'Thêm bài học mới' : 'Chỉnh sửa bài học'}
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
                    Tên bài học <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="text"
                    value={formData.lessonName}
                    onChange={(e) => setFormData({ ...formData, lessonName: e.target.value })}
                    placeholder="Nhập tên bài học"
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
                    value={formData.lessonOrder || ''}
                    onChange={(e) => setFormData({ ...formData, lessonOrder: e.target.value ? Number(e.target.value) : null })}
                    placeholder="Nhập thứ tự (tùy chọn)"
                    min={1}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số tiết phân bổ
                  </label>
                  <Input
                    type="number"
                    value={formData.periodsAllocated || ''}
                    onChange={(e) => setFormData({ ...formData, periodsAllocated: e.target.value ? Number(e.target.value) : null })}
                    placeholder="Nhập số tiết (tùy chọn)"
                    min={1}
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
      </div>
    </div>
  );
};

