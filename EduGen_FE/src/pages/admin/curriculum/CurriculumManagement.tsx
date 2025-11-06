import { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, X, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { useCurriculums } from '../../../hooks/useCurriculums';
import { useGrades } from '../../../hooks/useGrades';
import { useLessons } from '../../../hooks/useLessons';
import type { CurriculumResponse } from '../../../types/curriculum';
import type { Lesson } from '../../../types';
import type { LessonRequest } from '../../../services/lessonService';
import { notify } from '../../../components/common/Toast';

interface CurriculumForm {
  gradeId: number;
  name: string;
  curriculumType?: string;
  academicYear?: string;
  semester?: number;
  description?: string;
}

interface LessonForm {
  name: string;
  lessonNo: number | '';
}

export const CurriculumManagement = () => {
  const {
    curriculums,
    isLoading,
    error,
    fetchCurriculums,
    createCurriculum,
    updateCurriculum,
    deleteCurriculum,
    restoreCurriculum,
    clearError,
  } = useCurriculums();

  const { grades, fetchGrades } = useGrades();
  const { lessons, fetchLessons, createLesson, updateLesson, deleteLesson, isLoading: isLessonsLoading } = useLessons();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingCurriculum, setEditingCurriculum] = useState<CurriculumResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<CurriculumForm>({ 
    gradeId: 0,
    name: '',
    curriculumType: 'Cơ bản',
    academicYear: '2024-2025',
    semester: 1,
    description: ''
  });
  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(null);
  
  // Lesson management state
  const [expandedCurriculumId, setExpandedCurriculumId] = useState<number | null>(null);
  const [isLessonFormOpen, setIsLessonFormOpen] = useState(false);
  const [lessonFormMode, setLessonFormMode] = useState<'create' | 'edit'>('create');
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonSubmitting, setLessonSubmitting] = useState(false);
  const [lessonFormData, setLessonFormData] = useState<LessonForm>({ name: '', lessonNo: '' });

  useEffect(() => {
    fetchGrades();
    fetchCurriculums();
    fetchLessons();
  }, [fetchGrades, fetchCurriculums, fetchLessons]);

  useEffect(() => {
    if (selectedGradeId) {
      fetchCurriculums({ gradeId: selectedGradeId });
    } else {
      fetchCurriculums();
    }
  }, [selectedGradeId, fetchCurriculums]);

  // Get lessons for expanded curriculum
  const curriculumLessons = useMemo(() => {
    if (!expandedCurriculumId) return [];
    return lessons.filter(l => l.curriculumId === expandedCurriculumId && !(l as any).isDeleted)
      .sort((a, b) => (a.lessonNo || 0) - (b.lessonNo || 0));
  }, [lessons, expandedCurriculumId]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingCurriculum(null);
    setFormData({ 
      gradeId: 0,
      name: '',
      curriculumType: 'Cơ bản',
      academicYear: '2024-2025',
      semester: 1,
      description: ''
    });
    setIsFormOpen(true);
  };

  const handleEdit = (curriculum: CurriculumResponse) => {
    setFormMode('edit');
    setEditingCurriculum(curriculum);
    setFormData({ 
      gradeId: curriculum.gradeId,
      name: curriculum.name,
      curriculumType: curriculum.curriculumType || 'Cơ bản',
      academicYear: curriculum.academicYear || '2024-2025',
      semester: curriculum.semester || 1,
      description: curriculum.description || ''
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    const curriculumToDelete = curriculums.find(c => c.id === id);
    const curriculumName = curriculumToDelete?.name || 'khung chương trình này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa "${curriculumName}"?`)) {
      try {
        await deleteCurriculum(id);
        notify.success('Xóa khung chương trình thành công!', { autoClose: 2000 });
        await fetchCurriculums();
      } catch (err) {
        console.error('Error deleting curriculum:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa khung chương trình';
        notify.error(errorMessage);
      }
    }
  };

  const handleRestore = async (id: number) => {
    const curriculumToRestore = curriculums.find(c => c.id === id);
    const curriculumName = curriculumToRestore?.name || 'khung chương trình này';
    
    if (window.confirm(`Bạn có chắc chắn muốn khôi phục "${curriculumName}"?`)) {
      try {
        await restoreCurriculum(id);
        notify.success('Khôi phục khung chương trình thành công!', { autoClose: 2000 });
        await fetchCurriculums();
      } catch (err) {
        console.error('Error restoring curriculum:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể khôi phục khung chương trình';
        notify.error(errorMessage);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.gradeId || formData.gradeId <= 0) {
      alert('Vui lòng chọn khối lớp');
      return;
    }

    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên khung chương trình');
      return;
    }

    setSubmitting(true);
    try {
      if (formMode === 'create') {
        const created = await createCurriculum({
          gradeId: formData.gradeId,
          name: formData.name.trim(),
          curriculumType: formData.curriculumType,
          academicYear: formData.academicYear,
          semester: formData.semester,
          description: formData.description || undefined
        });
        if (created) {
          notify.success('Tạo khung chương trình thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingCurriculum(null);
          setFormData({ 
            gradeId: 0,
            name: '',
            curriculumType: 'Cơ bản',
            academicYear: '2024-2025',
            semester: 1,
            description: ''
          });
        }
      } else if (editingCurriculum) {
        const updated = await updateCurriculum(editingCurriculum.id, {
          gradeId: formData.gradeId,
          name: formData.name.trim(),
          curriculumType: formData.curriculumType,
          academicYear: formData.academicYear,
          semester: formData.semester,
          description: formData.description || undefined
        });
        if (updated) {
          notify.success('Cập nhật khung chương trình thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingCurriculum(null);
          setFormData({ 
            gradeId: 0,
            name: '',
            curriculumType: 'Cơ bản',
            academicYear: '2024-2025',
            semester: 1,
            description: ''
          });
        }
      }
    } catch (err) {
      console.error('Error submitting curriculum:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra';
      notify.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCurriculums = selectedGradeId
    ? curriculums.filter(c => c.gradeId === selectedGradeId)
    : curriculums;

  // Lesson handlers
  const handleToggleCurriculum = (curriculumId: number) => {
    if (expandedCurriculumId === curriculumId) {
      setExpandedCurriculumId(null);
    } else {
      setExpandedCurriculumId(curriculumId);
      fetchLessons();
    }
  };

  const handleCreateLesson = (curriculum: CurriculumResponse) => {
    setLessonFormMode('create');
    setEditingLesson(null);
    setLessonFormData({ name: '', lessonNo: '' });
    setEditingCurriculum(curriculum);
    setIsLessonFormOpen(true);
  };

  const handleEditLesson = (lesson: Lesson) => {
    setLessonFormMode('edit');
    setEditingLesson(lesson);
    setLessonFormData({
      name: lesson.name || '',
      lessonNo: lesson.lessonNo || ''
    });
    const curriculum = curriculums.find(c => c.id === lesson.curriculumId);
    if (curriculum) {
      setEditingCurriculum(curriculum);
    }
    setIsLessonFormOpen(true);
  };

  const handleDeleteLesson = async (id: number) => {
    const lessonToDelete = lessons.find(l => l.id === id);
    const lessonName = lessonToDelete?.name || 'bài học này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa "${lessonName}"?`)) {
      try {
        await deleteLesson(id);
        notify.success('Xóa bài học thành công!', { autoClose: 2000 });
        await fetchLessons();
      } catch (err) {
        console.error('Error deleting lesson:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa bài học';
        notify.error(errorMessage);
      }
    }
  };


  const handleLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingCurriculum) {
      alert('Không tìm thấy khung chương trình');
      return;
    }

    if (!lessonFormData.name.trim()) {
      alert('Vui lòng nhập tên bài học');
      return;
    }

    setLessonSubmitting(true);
    try {
      const payload: LessonRequest = {
        gradeId: editingCurriculum.gradeId,
        curriculumId: editingCurriculum.id,
        name: lessonFormData.name.trim(),
        lessonNo: lessonFormData.lessonNo ? Number(lessonFormData.lessonNo) : null,
      };

      if (lessonFormMode === 'create') {
        await createLesson(payload);
        notify.success('Tạo bài học thành công!', { autoClose: 2000 });
        setIsLessonFormOpen(false);
        setEditingLesson(null);
        setEditingCurriculum(null);
        setLessonFormData({ name: '', lessonNo: '' });
        await fetchLessons();
      } else if (editingLesson) {
        await updateLesson(editingLesson.id, payload);
        notify.success('Cập nhật bài học thành công!', { autoClose: 2000 });
        setIsLessonFormOpen(false);
        setEditingLesson(null);
        setEditingCurriculum(null);
        setLessonFormData({ name: '', lessonNo: '' });
        await fetchLessons();
      }
    } catch (err) {
      console.error('Error submitting lesson:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra';
      notify.error(errorMessage);
    } finally {
      setLessonSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý khung chương trình</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các khung chương trình theo khối lớp
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => fetchCurriculums()}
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
            Thêm khung chương trình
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

      {/* Filter by Grade */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Lọc theo khối lớp
        </label>
        <select
          value={selectedGradeId || ''}
          onChange={(e) => setSelectedGradeId(e.target.value ? Number(e.target.value) : null)}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Tất cả khối lớp</option>
          {grades.map(grade => (
            <option key={grade.gradeId} value={grade.gradeId}>
              {grade.gradeName}
            </option>
          ))}
        </select>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng khung chương trình</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{filteredCurriculums.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {filteredCurriculums.filter(c => c.isActive).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đã xóa</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {filteredCurriculums.filter(c => c.isDeleted).length}
          </div>
        </div>
      </div>

      {/* Curriculum List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : filteredCurriculums.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Chưa có khung chương trình nào</p>
            <p className="text-sm">Hãy tạo khung chương trình mới để bắt đầu</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên khung chương trình
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Khối lớp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Loại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Năm học
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Học kỳ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCurriculums.map((curriculum) => {
                  const isExpanded = expandedCurriculumId === curriculum.id;
                  return (
                    <>
                      <tr key={curriculum.id} className={curriculum.isDeleted ? 'opacity-50' : ''}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleCurriculum(curriculum.id)}
                            className="flex items-center gap-2 text-sm font-medium text-gray-900 hover:text-blue-600"
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                            {curriculum.name}
                          </button>
                        </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{curriculum.gradeName || `Grade ${curriculum.gradeId}`}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{curriculum.curriculumType || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{curriculum.academicYear || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{curriculum.semester || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {curriculum.isDeleted ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          Đã xóa
                        </span>
                      ) : curriculum.isActive ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Hoạt động
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                          Không hoạt động
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        {curriculum.isDeleted ? (
                          <button
                            onClick={() => handleRestore(curriculum.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Khôi phục"
                          >
                            <RotateCcw className="h-5 w-5" />
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(curriculum)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Sửa"
                            >
                              <Edit className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(curriculum.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Xóa"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpanded && !curriculum.isDeleted && (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 bg-gray-50">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                              <BookOpen className="h-5 w-5" />
                              Danh sách bài học ({curriculumLessons.length})
                            </h3>
                            <Button
                              size="sm"
                              onClick={() => handleCreateLesson(curriculum)}
                              className="flex items-center gap-2"
                            >
                              <Plus className="h-4 w-4" />
                              Thêm bài học
                            </Button>
                          </div>
                          {isLessonsLoading ? (
                            <div className="p-4 text-center text-gray-500">
                              <div className="animate-pulse">Đang tải...</div>
                            </div>
                          ) : curriculumLessons.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 bg-white rounded-lg border border-gray-200">
                              <p className="text-sm mb-2">Chưa có bài học nào trong khung chương trình này</p>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCreateLesson(curriculum)}
                                className="flex items-center gap-2 mx-auto"
                              >
                                <Plus className="h-4 w-4" />
                                Thêm bài học đầu tiên
                              </Button>
                            </div>
                          ) : (
                            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                              <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                  <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      STT
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Tên bài học
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Số bài
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Thao tác
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                  {curriculumLessons.map((lesson, index) => (
                                    <tr key={lesson.id} className="hover:bg-gray-50">
                                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                                        {index + 1}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {lesson.name}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                        {lesson.lessonNo || '-'}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-2">
                                          <button
                                            onClick={() => handleEditLesson(lesson)}
                                            className="text-blue-600 hover:text-blue-900"
                                            title="Sửa"
                                          >
                                            <Edit className="h-4 w-4" />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteLesson(lesson.id)}
                                            className="text-red-600 hover:text-red-900"
                                            title="Xóa"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
                );
              })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {formMode === 'create' ? 'Thêm khung chương trình mới' : 'Chỉnh sửa khung chương trình'}
              </h2>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Khối lớp <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gradeId}
                  onChange={(e) => setFormData({ ...formData, gradeId: Number(e.target.value) })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={formMode === 'edit'}
                >
                  <option value={0}>Chọn khối lớp</option>
                  {grades.map(grade => (
                    <option key={grade.gradeId} value={grade.gradeId}>
                      {grade.gradeName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên khung chương trình <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nhập tên khung chương trình"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại khung chương trình
                  </label>
                  <select
                    value={formData.curriculumType}
                    onChange={(e) => setFormData({ ...formData, curriculumType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Cơ bản">Cơ bản</option>
                    <option value="Nâng cao">Nâng cao</option>
                    <option value="Lớp chuyên">Lớp chuyên</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Năm học
                  </label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="2024-2025"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Học kỳ
                </label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={1}>Học kỳ 1</option>
                  <option value={2}>Học kỳ 2</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={6}
                  className="w-full min-h-[150px] px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                  placeholder="Nhập mô tả chi tiết về khung chương trình..."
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
                  disabled={submitting}
                  className="flex items-center gap-2"
                >
                  {submitting ? 'Đang xử lý...' : formMode === 'create' ? 'Tạo khung chương trình' : 'Cập nhật'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Form Modal */}
      {isLessonFormOpen && editingCurriculum && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">
                {lessonFormMode === 'create' ? 'Thêm bài học mới' : 'Chỉnh sửa bài học'}
              </h2>
              <button
                onClick={() => {
                  setIsLessonFormOpen(false);
                  setEditingLesson(null);
                  setEditingCurriculum(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleLessonSubmit} className="p-6 space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Khung chương trình:</span> {editingCurriculum.name}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Khối lớp:</span> {editingCurriculum.gradeName || `Grade ${editingCurriculum.gradeId}`}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên bài học <span className="text-red-500">*</span>
                </label>
                <Input
                  value={lessonFormData.name}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, name: e.target.value })}
                  placeholder="VD: Bài 1: Truyện cổ tích Tấm Cám"
                  required
                  autoFocus
                />
                <p className="mt-1 text-xs text-gray-500">
                  Nhập tên bài học cụ thể, không phải thể loại chung
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số bài
                </label>
                <Input
                  type="number"
                  value={lessonFormData.lessonNo}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, lessonNo: e.target.value ? Number(e.target.value) : '' })}
                  placeholder="VD: 1, 2, 3..."
                  min="1"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsLessonFormOpen(false);
                    setEditingLesson(null);
                    setEditingCurriculum(null);
                  }}
                  disabled={lessonSubmitting}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={lessonSubmitting}
                  className="flex items-center gap-2"
                >
                  {lessonSubmitting ? 'Đang xử lý...' : lessonFormMode === 'create' ? 'Tạo bài học' : 'Cập nhật'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


