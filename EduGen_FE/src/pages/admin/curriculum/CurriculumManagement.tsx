import React, { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, X, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { useCurriculums } from '../../../hooks/useCurriculums';
import { useGrades } from '../../../hooks/useGrades';
import type { CurriculumResponse, CurriculumSemesterRequest } from '../../../types/curriculum';
import { notify } from '../../../components/common/Toast';
import { useAuthStore } from '../../../store/useAuthStore';
import { lessonService, type LessonRequest } from '../../../services/lessonService';

interface CurriculumForm {
  gradeId: number;
  curriculumName: string;
  curriculumCode?: string;
  academicYear?: string;
  description?: string;
  status?: string;
  semesters: CurriculumSemesterRequest[];
}

export const CurriculumManagement = () => {
  const {
    curriculums,
    isLoading,
    error,
    fetchCurriculums,
    fetchCurriculumsByGradeId,
    createCurriculum,
    updateCurriculum,
    deleteCurriculum,
    restoreCurriculum,
    clearError,
  } = useCurriculums();

  const { grades, fetchGrades, isLoading: isLoadingGrades } = useGrades();
  const { user } = useAuthStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingCurriculum, setEditingCurriculum] = useState<CurriculumResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<CurriculumForm>({ 
    gradeId: 0,
    curriculumName: '',
    curriculumCode: '',
    academicYear: '2024-2025',
    description: '',
    status: 'DRAFT',
    semesters: [
      { semesterNumber: 1, semesterName: 'Học kỳ 1', startDate: '', endDate: '', totalPeriods: 0 },
      { semesterNumber: 2, semesterName: 'Học kỳ 2', startDate: '', endDate: '', totalPeriods: 0 }
    ]
  });
  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(null);
  const [expandedCurriculumIds, setExpandedCurriculumIds] = useState<Set<number>>(new Set());
  const [openLessonFormSemesterId, setOpenLessonFormSemesterId] = useState<number | null>(null);
  const [lessonFormData, setLessonFormData] = useState<{
    lessonName: string;
    lessonOrder: number;
    periodsAllocated: number;
    description: string;
  }>({
    lessonName: '',
    lessonOrder: 0,
    periodsAllocated: 0,
    description: ''
  });
  const [submittingLesson, setSubmittingLesson] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
  const [editingLessonData, setEditingLessonData] = useState<{
    lessonName: string;
    lessonOrder: number;
    periodsAllocated: number;
    description: string;
  } | null>(null);
  const [deletingLessonId, setDeletingLessonId] = useState<number | null>(null);

  useEffect(() => {
    fetchGrades();
    fetchCurriculums();
  }, [fetchGrades, fetchCurriculums]);

  useEffect(() => {
    if (selectedGradeId) {
      fetchCurriculumsByGradeId(selectedGradeId);
    } else {
      fetchCurriculums();
    }
  }, [selectedGradeId, fetchCurriculums, fetchCurriculumsByGradeId]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingCurriculum(null);
    setFormData({ 
      gradeId: 0,
      curriculumName: '',
      curriculumCode: '',
      academicYear: '2024-2025',
      description: '',
      status: 'DRAFT',
      semesters: [
        { semesterNumber: 1, semesterName: 'Học kỳ 1', startDate: '', endDate: '', totalPeriods: 0 },
        { semesterNumber: 2, semesterName: 'Học kỳ 2', startDate: '', endDate: '', totalPeriods: 0 }
      ]
    });
    setIsFormOpen(true);
  };

  const handleEdit = (curriculum: CurriculumResponse) => {
    setFormMode('edit');
    setEditingCurriculum(curriculum);
    setFormData({ 
      gradeId: curriculum.gradeId,
      curriculumName: curriculum.curriculumName,
      curriculumCode: curriculum.curriculumCode || '',
      academicYear: curriculum.academicYear || '2024-2025',
      description: curriculum.description || '',
      status: curriculum.status || 'DRAFT',
      semesters: curriculum.semesters?.map(s => ({
        semesterNumber: s.semesterNumber,
        semesterName: s.semesterName,
        startDate: s.startDate || '',
        endDate: s.endDate || '',
        totalPeriods: s.totalPeriods || 0
      })) || [
        { semesterNumber: 1, semesterName: 'Học kỳ 1', startDate: '', endDate: '', totalPeriods: 0 },
        { semesterNumber: 2, semesterName: 'Học kỳ 2', startDate: '', endDate: '', totalPeriods: 0 }
      ]
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    const curriculumToDelete = curriculums.find(c => c.id === id);
    const curriculumName = curriculumToDelete?.curriculumName || 'giáo trình này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa "${curriculumName}"?`)) {
      try {
        await deleteCurriculum(id);
        notify.success('Xóa giáo trình thành công!', { autoClose: 2000 });
        await fetchCurriculums();
      } catch (err) {
        console.error('Error deleting curriculum:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa giáo trình';
        notify.error(errorMessage);
      }
    }
  };

  const handleRestore = async (id: number) => {
    const curriculumToRestore = curriculums.find(c => c.id === id);
    const curriculumName = curriculumToRestore?.curriculumName || 'giáo trình này';
    
    if (window.confirm(`Bạn có chắc chắn muốn khôi phục "${curriculumName}"?`)) {
      try {
        await restoreCurriculum(id);
        notify.success('Khôi phục giáo trình thành công!', { autoClose: 2000 });
        await fetchCurriculums();
      } catch (err) {
        console.error('Error restoring curriculum:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể khôi phục giáo trình';
        notify.error(errorMessage);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.gradeId || formData.gradeId <= 0) {
      notify.error('Vui lòng chọn khối lớp');
      return;
    }

    if (!formData.curriculumName.trim()) {
      notify.error('Vui lòng nhập tên giáo trình');
      return;
    }

    setSubmitting(true);
    try {
      if (formMode === 'create') {
        const created = await createCurriculum({
          gradeId: formData.gradeId,
          curriculumName: formData.curriculumName.trim(),
          curriculumCode: formData.curriculumCode || undefined,
          academicYear: formData.academicYear || undefined,
          description: formData.description || undefined,
          status: formData.status || undefined,
          createdById: user?.id,
          semesters: formData.semesters.map(s => ({
            semesterNumber: s.semesterNumber,
            semesterName: s.semesterName,
            startDate: s.startDate && s.startDate.trim() ? s.startDate.trim() : null,
            endDate: s.endDate && s.endDate.trim() ? s.endDate.trim() : null,
            totalPeriods: s.totalPeriods || 0
          }))
        });
        if (created) {
          notify.success('Tạo giáo trình thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingCurriculum(null);
          setFormData({ 
            gradeId: 0,
            curriculumName: '',
            curriculumCode: '',
            academicYear: '2024-2025',
            description: '',
            status: 'DRAFT',
            semesters: [
              { semesterNumber: 1, semesterName: 'Học kỳ 1', startDate: '', endDate: '', totalPeriods: 0 },
              { semesterNumber: 2, semesterName: 'Học kỳ 2', startDate: '', endDate: '', totalPeriods: 0 }
            ]
          });
          // Refresh danh sách theo filter hiện tại
          if (selectedGradeId) {
            await fetchCurriculumsByGradeId(selectedGradeId);
          } else {
            await fetchCurriculums();
          }
        }
      } else if (editingCurriculum) {
        // Cảnh báo nếu thay đổi lớp và curriculum có lessons
        const hasLessons = editingCurriculum.semesters?.some(s => s.lessons && s.lessons.length > 0);
        const gradeChanged = editingCurriculum.gradeId !== formData.gradeId;
        
        if (gradeChanged && hasLessons) {
          const confirmChange = window.confirm(
            'Giáo trình này đã có bài học. Việc thay đổi khối lớp có thể ảnh hưởng đến các bài học hiện có. Bạn có chắc chắn muốn tiếp tục?'
          );
          if (!confirmChange) {
            setSubmitting(false);
            return;
          }
        }
        
        const updated = await updateCurriculum(editingCurriculum.id, {
          gradeId: formData.gradeId,
          curriculumName: formData.curriculumName.trim(),
          curriculumCode: formData.curriculumCode?.trim() || undefined,
          academicYear: formData.academicYear?.trim() || undefined,
          description: formData.description?.trim() || undefined,
          status: formData.status || undefined,
          semesters: formData.semesters.map(s => ({
            semesterNumber: s.semesterNumber,
            semesterName: s.semesterName,
            startDate: s.startDate && s.startDate.trim() ? s.startDate.trim() : null,
            endDate: s.endDate && s.endDate.trim() ? s.endDate.trim() : null,
            totalPeriods: s.totalPeriods || 0
          }))
        });
        if (updated) {
          notify.success('Cập nhật giáo trình thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingCurriculum(null);
          setFormData({ 
            gradeId: 0,
            curriculumName: '',
            curriculumCode: '',
            academicYear: '2024-2025',
            description: '',
            status: 'DRAFT',
            semesters: [
              { semesterNumber: 1, semesterName: 'Học kỳ 1', startDate: '', endDate: '', totalPeriods: 0 },
              { semesterNumber: 2, semesterName: 'Học kỳ 2', startDate: '', endDate: '', totalPeriods: 0 }
            ]
          });
          // Refresh danh sách theo filter hiện tại
          if (selectedGradeId) {
            await fetchCurriculumsByGradeId(selectedGradeId);
          } else {
            await fetchCurriculums();
          }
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

  const toggleExpandCurriculum = (curriculumId: number) => {
    setExpandedCurriculumIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(curriculumId)) {
        newSet.delete(curriculumId);
      } else {
        newSet.add(curriculumId);
      }
      return newSet;
    });
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      // Kiểm tra nếu ngày không hợp lệ
      if (isNaN(date.getTime())) {
        return dateString;
      }
      // Kiểm tra nếu năm quá nhỏ (như 0026)
      const year = date.getFullYear();
      if (year < 1000 || year > 9999) {
        return dateString;
      }
      return date.toLocaleDateString('vi-VN');
    } catch {
      return dateString;
    }
  };

  const handleOpenLessonForm = (semesterId: number) => {
    // Đóng form edit lesson nếu đang mở
    setEditingLessonId(null);
    setEditingLessonData(null);
    setOpenLessonFormSemesterId(semesterId);
    // Tính lessonOrder tiếp theo dựa trên số lượng lessons hiện có
    const curriculum = curriculums.find(c => c.semesters?.some(s => s.id === semesterId));
    const semester = curriculum?.semesters?.find(s => s.id === semesterId);
    const nextOrder = (semester?.lessons?.length || 0) + 1;
    setLessonFormData({
      lessonName: '',
      lessonOrder: nextOrder,
      periodsAllocated: 0,
      description: ''
    });
  };

  interface LessonListItem {
    id: number;
    lessonName?: string;
    name?: string;
    lessonOrder?: number;
    periodsAllocated?: number;
    description?: string;
  }

  const handleEditLesson = (lesson: LessonListItem) => {
    setEditingLessonId(lesson.id);
    setEditingLessonData({
      lessonName: lesson.lessonName || lesson.name || '',
      lessonOrder: lesson.lessonOrder || 0,
      periodsAllocated: lesson.periodsAllocated || 0,
      description: lesson.description || ''
    });
    // Đóng form tạo lesson mới nếu đang mở
    setOpenLessonFormSemesterId(null);
  };

  const handleCancelEditLesson = () => {
    setEditingLessonId(null);
    setEditingLessonData(null);
  };

  const handleUpdateLesson = async (lessonId: number, semesterId: number, curriculumGradeId: number) => {
    if (!editingLessonData || !editingLessonData.lessonName.trim()) {
      notify.error('Vui lòng nhập tên bài học');
      return;
    }

    setSubmittingLesson(true);
    try {
      const payload: LessonRequest = {
        gradeId: curriculumGradeId,
        curriculumSemesterId: semesterId,
        lessonName: editingLessonData.lessonName.trim(),
        lessonOrder: editingLessonData.lessonOrder || null,
        periodsAllocated: editingLessonData.periodsAllocated || null,
        description: editingLessonData.description || null
      };

      await lessonService.updateLesson(lessonId, payload);
      notify.success('Cập nhật bài học thành công!', { autoClose: 2000 });
      handleCancelEditLesson();
      await fetchCurriculums();
    } catch (err) {
      console.error('Error updating lesson:', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể cập nhật bài học';
      notify.error(errorMessage);
    } finally {
      setSubmittingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bài học này?')) {
      return;
    }

    setDeletingLessonId(lessonId);
    try {
      await lessonService.deleteLesson(lessonId);
      notify.success('Xóa bài học thành công!', { autoClose: 2000 });
      await fetchCurriculums();
    } catch (err) {
      console.error('Error deleting lesson:', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể xóa bài học';
      notify.error(errorMessage);
    } finally {
      setDeletingLessonId(null);
    }
  };

  const handleCloseLessonForm = () => {
    setOpenLessonFormSemesterId(null);
    setEditingLessonId(null);
    setEditingLessonData(null);
    setLessonFormData({
      lessonName: '',
      lessonOrder: 0,
      periodsAllocated: 0,
      description: ''
    });
  };

  const handleSubmitLesson = async (semesterId: number, curriculumGradeId: number) => {
    if (!lessonFormData.lessonName.trim()) {
      notify.error('Vui lòng nhập tên bài học');
      return;
    }

    setSubmittingLesson(true);
    try {
      const payload: LessonRequest = {
        gradeId: curriculumGradeId,
        curriculumSemesterId: semesterId,
        lessonName: lessonFormData.lessonName.trim(),
        lessonOrder: lessonFormData.lessonOrder || null,
        periodsAllocated: lessonFormData.periodsAllocated || null,
        description: lessonFormData.description || null
      };

      await lessonService.createLesson(payload);
      notify.success('Tạo bài học thành công!', { autoClose: 2000 });
      handleCloseLessonForm();
      // Refresh danh sách curriculum để cập nhật số lượng lessons
      await fetchCurriculums();
    } catch (err) {
      console.error('Error creating lesson:', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể tạo bài học';
      notify.error(errorMessage);
    } finally {
      setSubmittingLesson(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý giáo trình</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các giáo trình theo khối lớp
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
            Thêm giáo trình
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
          <div className="text-sm text-gray-600">Tổng giáo trình</div>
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
            <p className="text-lg font-medium mb-2">Chưa có giáo trình nào</p>
            <p className="text-sm">Hãy tạo giáo trình mới để bắt đầu</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên giáo trình
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Khối lớp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Năm học
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số học kỳ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tổng tiết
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
                  const isExpanded = expandedCurriculumIds.has(curriculum.id);
                  const totalPeriods = curriculum.semesters?.reduce((sum, s) => sum + (s.totalPeriods || 0), 0) || 0;
                  const totalLessons = curriculum.semesters?.reduce((sum, s) => sum + (s.lessons?.length || 0), 0) || 0;
                  
                  return (
                    <React.Fragment key={curriculum.id}>
                      <tr className={curriculum.isDeleted ? 'opacity-50' : ''}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {curriculum.semesters && curriculum.semesters.length > 0 && (
                              <button
                                onClick={() => toggleExpandCurriculum(curriculum.id)}
                                className="text-gray-400 hover:text-gray-600"
                                title={isExpanded ? 'Thu gọn' : 'Mở rộng'}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </button>
                            )}
                            <div>
                      <div className="text-sm font-medium text-gray-900">{curriculum.curriculumName}</div>
                      {curriculum.description && (
                        <div className="text-sm text-gray-500">{curriculum.description}</div>
                      )}
                            </div>
                          </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-mono">{curriculum.curriculumCode || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{curriculum.gradeName || `Grade ${curriculum.gradeId}`}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{curriculum.academicYear || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {curriculum.semesters?.length || 0} học kỳ
                            {totalLessons > 0 && (
                              <div className="text-xs text-gray-500">{totalLessons} bài học</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{totalPeriods} tiết</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {curriculum.isDeleted ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          Đã xóa
                        </span>
                      ) : curriculum.status === 'ACTIVE' ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Đang hoạt động
                        </span>
                      ) : curriculum.status === 'DRAFT' ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Bản nháp
                        </span>
                      ) : curriculum.status === 'ARCHIVED' ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                          Đã lưu trữ
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                          -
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
                      {isExpanded && curriculum.semesters && curriculum.semesters.length > 0 && (
                        <tr>
                          <td colSpan={8} className="px-6 py-4 bg-gray-50">
                            <div className="space-y-3">
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">Chi tiết học kỳ:</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {curriculum.semesters.map((semester) => (
                                  <div key={semester.id} className="bg-white p-4 rounded-lg border border-gray-200">
                                    <div className="flex justify-between items-start mb-2">
                                      <h5 className="text-sm font-medium text-gray-900">
                                        {semester.semesterName}
                                      </h5>
                                      <span className="text-xs text-gray-500">HK{semester.semesterNumber}</span>
                                    </div>
                                    <div className="space-y-2 text-xs text-gray-600 mb-3">
                                      <div className="flex justify-between">
                                        <span>Ngày bắt đầu:</span>
                                        <span className="font-medium">{formatDate(semester.startDate)}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Ngày kết thúc:</span>
                                        <span className="font-medium">{formatDate(semester.endDate)}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Tổng số tiết:</span>
                                        <span className="font-medium">{semester.totalPeriods || 0} tiết</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span>Số bài học:</span>
                                        <span className="font-medium">{semester.lessons?.length || 0} bài</span>
                                      </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-3 mt-3">
                                      <button
                                        onClick={() => handleOpenLessonForm(semester.id)}
                                        disabled={editingLessonId !== null || submittingLesson}
                                        className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        <Plus className="h-3 w-3" />
                                        Thêm bài học
                                      </button>
                                      
                                      {openLessonFormSemesterId === semester.id && (
                                        <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                          <div className="space-y-2">
                                            <div>
                                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                                Tên bài học <span className="text-red-500">*</span>
                                              </label>
                                              <input
                                                type="text"
                                                value={lessonFormData.lessonName}
                                                onChange={(e) => setLessonFormData({ ...lessonFormData, lessonName: e.target.value })}
                                                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Nhập tên bài học"
                                              />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                              <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                  Thứ tự
                                                </label>
                                                <input
                                                  type="number"
                                                  min="0"
                                                  value={lessonFormData.lessonOrder}
                                                  onChange={(e) => setLessonFormData({ ...lessonFormData, lessonOrder: Number(e.target.value) || 0 })}
                                                  className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                              </div>
                                              <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                  Số tiết
                                                </label>
                                                <input
                                                  type="number"
                                                  min="0"
                                                  value={lessonFormData.periodsAllocated}
                                                  onChange={(e) => setLessonFormData({ ...lessonFormData, periodsAllocated: Number(e.target.value) || 0 })}
                                                  className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                              </div>
                                            </div>
                                            <div>
                                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                                Mô tả
                                              </label>
                                              <textarea
                                                value={lessonFormData.description}
                                                onChange={(e) => setLessonFormData({ ...lessonFormData, description: e.target.value })}
                                                rows={2}
                                                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Nhập mô tả (tùy chọn)"
                                              />
                                            </div>
                                            <div className="flex gap-2 pt-2">
                                              <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleCloseLessonForm}
                                                disabled={submittingLesson}
                                                className="flex-1 text-xs"
                                              >
                                                Hủy
                                              </Button>
                                              <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => handleSubmitLesson(semester.id, curriculum.gradeId)}
                                                disabled={submittingLesson}
                                                className="flex-1 text-xs"
                                              >
                                                {submittingLesson ? 'Đang tạo...' : 'Tạo bài học'}
                                              </Button>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {semester.lessons && semester.lessons.length > 0 && (
                                        <div className="mt-3 space-y-2">
                                          <div className="text-xs font-medium text-gray-700 mb-2">Danh sách bài học:</div>
                                          {semester.lessons.map((lesson: LessonListItem) => (
                                            <div key={lesson.id}>
                                              {editingLessonId === lesson.id ? (
                                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                                                  <div className="space-y-2">
                                                    <div>
                                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                                        Tên bài học <span className="text-red-500">*</span>
                                                      </label>
                                                      <input
                                                        type="text"
                                                        value={editingLessonData?.lessonName || ''}
                                                        onChange={(e) => setEditingLessonData({
                                                          ...editingLessonData!,
                                                          lessonName: e.target.value
                                                        })}
                                                        className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder="Nhập tên bài học"
                                                      />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                      <div>
                                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                                          Thứ tự
                                                        </label>
                                                        <input
                                                          type="number"
                                                          min="0"
                                                          value={editingLessonData?.lessonOrder || 0}
                                                          onChange={(e) => setEditingLessonData({
                                                            ...editingLessonData!,
                                                            lessonOrder: Number(e.target.value) || 0
                                                          })}
                                                          className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                        />
                                                      </div>
                                                      <div>
                                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                                          Số tiết
                                                        </label>
                                                        <input
                                                          type="number"
                                                          min="0"
                                                          value={editingLessonData?.periodsAllocated || 0}
                                                          onChange={(e) => setEditingLessonData({
                                                            ...editingLessonData!,
                                                            periodsAllocated: Number(e.target.value) || 0
                                                          })}
                                                          className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                        />
                                                      </div>
                                                    </div>
                                                    <div>
                                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                                        Mô tả
                                                      </label>
                                                      <textarea
                                                        value={editingLessonData?.description || ''}
                                                        onChange={(e) => setEditingLessonData({
                                                          ...editingLessonData!,
                                                          description: e.target.value
                                                        })}
                                                        rows={2}
                                                        className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder="Nhập mô tả (tùy chọn)"
                                                      />
                                                    </div>
                                                    <div className="flex gap-2 pt-2">
                                                      <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleCancelEditLesson}
                                                        disabled={submittingLesson}
                                                        className="flex-1 text-xs"
                                                      >
                                                        Hủy
                                                      </Button>
                                                      <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={() => handleUpdateLesson(lesson.id, semester.id, curriculum.gradeId)}
                                                        disabled={submittingLesson}
                                                        className="flex-1 text-xs"
                                                      >
                                                        {submittingLesson ? 'Đang cập nhật...' : 'Cập nhật'}
                                                      </Button>
                                                    </div>
                                                  </div>
                                                </div>
                                              ) : (
                                                <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded flex justify-between items-start gap-2">
                                                  <div className="flex-1">
                                                    <div className="flex justify-between items-center">
                                                      <span className="font-medium">{lesson.lessonName || lesson.name}</span>
                                                      {lesson.periodsAllocated && (
                                                        <span className="text-gray-500 ml-2">{lesson.periodsAllocated} tiết</span>
                                                      )}
                                                    </div>
                                                    {lesson.lessonOrder && (
                                                      <div className="text-gray-500 mt-1">Thứ tự: {lesson.lessonOrder}</div>
                                                    )}
                                                    {lesson.description && (
                                                      <div className="text-gray-500 mt-1 text-xs italic">
                                                        {lesson.description}
                                                      </div>
                                                    )}
                                                  </div>
                                                  <div className="flex gap-1">
                                                    <button
                                                      onClick={() => handleEditLesson(lesson)}
                                                      className="text-blue-600 hover:text-blue-900 p-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                                      title="Sửa"
                                                      disabled={deletingLessonId === lesson.id || submittingLesson || editingLessonId !== null}
                                                    >
                                                      <Edit className="h-3 w-3" />
                                                    </button>
                                                    <button
                                                      onClick={() => handleDeleteLesson(lesson.id)}
                                                      className="text-red-600 hover:text-red-900 p-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                                      title="Xóa"
                                                      disabled={deletingLessonId === lesson.id || submittingLesson || editingLessonId !== null}
                                                    >
                                                      {deletingLessonId === lesson.id ? (
                                                        <div className="h-3 w-3 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                                                      ) : (
                                                        <Trash2 className="h-3 w-3" />
                                                      )}
                                                    </button>
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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
                {formMode === 'create' ? 'Thêm giáo trình mới' : 'Chỉnh sửa giáo trình'}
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
                  value={formData.gradeId || ''}
                  onChange={(e) => {
                    const selectedGradeId = e.target.value ? Number(e.target.value) : 0;
                    setFormData({ ...formData, gradeId: selectedGradeId });
                  }}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  disabled={isLoadingGrades}
                >
                  <option value="">-- Chọn khối lớp --</option>
                  {grades
                    .filter(grade => grade.status === 'active')
                    .sort((a, b) => (a.gradeLevel || 0) - (b.gradeLevel || 0))
                    .map(grade => (
                    <option key={grade.gradeId} value={grade.gradeId}>
                      {grade.gradeName}
                    </option>
                  ))}
                  {!isLoadingGrades && grades.filter(grade => grade.status === 'active').length === 0 && (
                    <option value="" disabled>Không có khối lớp nào</option>
                  )}
                </select>
                {isLoadingGrades && (
                  <p className="mt-1 text-xs text-gray-500">Đang tải danh sách khối lớp...</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên giáo trình <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.curriculumName}
                  onChange={(e) => setFormData({ ...formData, curriculumName: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="VD: Giáo trình Ngữ Văn 10"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mã giáo trình
                  </label>
                  <input
                    type="text"
                    value={formData.curriculumCode}
                    onChange={(e) => setFormData({ ...formData, curriculumCode: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="VD: NV10-2024"
                  />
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
                  Trạng thái
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="DRAFT">Bản nháp</option>
                  <option value="ACTIVE">Đang hoạt động</option>
                  <option value="ARCHIVED">Đã lưu trữ</option>
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">
                    Học kỳ
                </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newSemesterNumber = formData.semesters.length + 1;
                      setFormData({
                        ...formData,
                        semesters: [
                          ...formData.semesters,
                          {
                            semesterNumber: newSemesterNumber,
                            semesterName: `Học kỳ ${newSemesterNumber}`,
                            startDate: '',
                            endDate: '',
                            totalPeriods: 0
                          }
                        ]
                      });
                    }}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Thêm học kỳ
                  </Button>
                </div>
                <div className="space-y-4 border border-gray-200 rounded-lg p-4">
                  {formData.semesters.map((semester, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-sm font-medium text-gray-700">Học kỳ {semester.semesterNumber}</h4>
                        {formData.semesters.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updatedSemesters = formData.semesters
                                .filter((_, i) => i !== index)
                                .map((s, i) => ({ ...s, semesterNumber: i + 1 }));
                              setFormData({ ...formData, semesters: updatedSemesters });
                            }}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Tên học kỳ
                        </label>
                        <input
                          type="text"
                          value={semester.semesterName}
                          onChange={(e) => {
                            const updatedSemesters = [...formData.semesters];
                            updatedSemesters[index] = { ...semester, semesterName: e.target.value };
                            setFormData({ ...formData, semesters: updatedSemesters });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          placeholder="VD: Học kỳ 1"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Ngày bắt đầu
                          </label>
                          <input
                            type="date"
                            value={semester.startDate || ''}
                            onChange={(e) => {
                              const updatedSemesters = [...formData.semesters];
                              updatedSemesters[index] = { ...semester, startDate: e.target.value || null };
                              setFormData({ ...formData, semesters: updatedSemesters });
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Ngày kết thúc
                          </label>
                          <input
                            type="date"
                            value={semester.endDate || ''}
                            onChange={(e) => {
                              const updatedSemesters = [...formData.semesters];
                              updatedSemesters[index] = { ...semester, endDate: e.target.value || null };
                              setFormData({ ...formData, semesters: updatedSemesters });
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Tổng số tiết
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={semester.totalPeriods}
                          onChange={(e) => {
                            const updatedSemesters = [...formData.semesters];
                            updatedSemesters[index] = { ...semester, totalPeriods: Number(e.target.value) || 0 };
                            setFormData({ ...formData, semesters: updatedSemesters });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nhập mô tả về giáo trình"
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
                  {submitting ? 'Đang xử lý...' : formMode === 'create' ? 'Tạo giáo trình' : 'Cập nhật'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


