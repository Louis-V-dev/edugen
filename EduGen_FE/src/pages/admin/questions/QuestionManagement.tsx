import { useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCcw, Sparkles } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { QuestionFilters } from '../../../components/feature/question/QuestionFilters';
import { QuestionList } from '../../../components/feature/question/QuestionList';
import { QuestionFormModal } from '../../../components/feature/question/QuestionFormModal';
import { GenerateQuestionModal } from '../../../components/feature/question/GenerateQuestionModal';
import { useQuestions } from '../../../hooks/useQuestions';
import { useQuestionMetadata } from '../../../hooks/useQuestionMetadata';
import { useGrades } from '../../../hooks/useGrades';
import { useLessons } from '../../../hooks/useLessons';
import type { Question, QuestionForm, QuestionFilters as FilterType } from '../../../types';

export const QuestionManagement = () => {
  const {
    questions,
    fetchQuestions,
    fetchQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    restoreQuestion,
    approveQuestion,
    rejectQuestion,
    isLoading,
    error,
    total,
    page,
    size,
    totalPages,
    keyword,
    search,
    changePage,
    changeSize,
    clearError,
  } = useQuestions();

  const { questionLevels, questionTypeDetails, error: metadataError } = useQuestionMetadata();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filters, setFilters] = useState<FilterType>({});
  const { grades, fetchGrades, isLoading: isGradesLoading } = useGrades();
  const {
    lessons,
    fetchLessons,
    isLoading: isLessonsLoading,
  } = useLessons();
  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  // Fetch questions when filters or pagination change
  useEffect(() => {
    fetchGrades().catch((err) => console.error('Failed to load grades', err));
  }, [fetchGrades]);

  useEffect(() => {
    if (grades.length > 0 && (selectedGradeId === null || selectedGradeId === undefined)) {
      setSelectedGradeId(grades[0].gradeId);
    }
  }, [grades, selectedGradeId]);

  useEffect(() => {
    const targetGradeId =
      selectedGradeId !== null && selectedGradeId !== undefined
        ? selectedGradeId
        : grades.length > 0
        ? grades[0].gradeId
        : null;

    if (targetGradeId) {
      fetchLessons(targetGradeId).catch((err) => console.error('Failed to load lessons', err));
    }
  }, [selectedGradeId, grades, fetchLessons]);

  useEffect(() => {
    if (!grades.length && selectedGradeId == null) {
      return;
    }

    const activeGradeId =
      selectedGradeId !== null && selectedGradeId !== undefined
        ? selectedGradeId
        : grades.length > 0
        ? grades[0].gradeId
        : undefined;

    fetchQuestions({
      keyword: searchKeyword || keyword || '',
      page,
      size,
      gradeId: activeGradeId,
      questionType: filters.type ? String(filters.type) : undefined,
      levelId: filters.difficulty ? Number(filters.difficulty) : undefined,
      lessonId: filters.lessonId ? Number(filters.lessonId) : null,
    });
  }, [page, size, searchKeyword, keyword, fetchQuestions, selectedGradeId, grades, filters]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingQuestion(null);
    setIsFormOpen(true);
  };

  const handleGenerate = () => {
    setIsGenerateModalOpen(true);
  };

  const handleGenerateSuccess = () => {
    // Refresh questions list after successful generation
    fetchQuestions({
      keyword: searchKeyword || keyword || '',
      page: 0,
      size,
      gradeId: selectedGradeId ?? undefined,
      questionType: filters.type ? String(filters.type) : undefined,
      levelId: filters.difficulty ? Number(filters.difficulty) : undefined,
      lessonId: filters.lessonId ? Number(filters.lessonId) : null,
    });
  };

  const handleEdit = async (question: Question) => {
    try {
      const response = await fetchQuestion(question.questionId);
      if (response.success && response.data) {
        setEditingQuestion(response.data);
        setFormMode('edit');
        setIsFormOpen(true);
      }
    } catch (err) {
      console.error('Error fetching question:', err);
    }
  };

  const handleDelete = async (questionId: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) {
      const response = await deleteQuestion(questionId);
      if (response.success) {
        // Success handled by toast
      }
    }
  };

  const handleRestore = async (questionId: number) => {
    const response = await restoreQuestion(questionId);
    if (response.success) {
      // Success handled by toast
    }
  };

  const handleApprove = async (questionId: number) => {
    const response = await approveQuestion(questionId);
    if (response.success) {
      // Refresh questions list
      fetchQuestions({
        keyword: searchKeyword || keyword || '',
        page: 0,
        size,
        gradeId: selectedGradeId ?? undefined,
        questionType: filters.type ? String(filters.type) : undefined,
        levelId: filters.difficulty ? Number(filters.difficulty) : undefined,
        lessonId: filters.lessonId ? Number(filters.lessonId) : null,
      });
    } else {
      alert(response.message || 'Không thể duyệt câu hỏi');
    }
  };

  const handleReject = async (questionId: number) => {
    const response = await rejectQuestion(questionId);
    if (response.success) {
      // Refresh questions list
      fetchQuestions({
        keyword: searchKeyword || keyword || '',
        page: 0,
        size,
        gradeId: selectedGradeId ?? undefined,
        questionType: filters.type ? String(filters.type) : undefined,
        levelId: filters.difficulty ? Number(filters.difficulty) : undefined,
        lessonId: filters.lessonId ? Number(filters.lessonId) : null,
      });
    } else {
      alert(response.message || 'Không thể từ chối câu hỏi');
    }
  };

  const handleSubmit = async (formData: QuestionForm) => {
    setSubmitting(true);
    try {
      // Transform form data to API format
      const payload = {
        questionType: formData.questionType.toUpperCase(),
        questionText: formData.questionText,
        explanationText: formData.explanationText || '',
        imgUrl: formData.imgUrl || '',
        levelId: formData.levelId, // Send levelId (number) instead of level (string)
        gradeId: formData.gradeId || undefined,
        lessonId: formData.lessonId || undefined,
        skillId: formData.skillId || undefined,
        passageId: formData.passageId || undefined,
        creationOptionRequests: formData.options?.map((opt) => ({
          optionText: opt.optionText,
          explanationOption: opt.explanationOption || '',
          isCorrect: opt.isCorrect,
        })) || [],
      };

      console.log('Submitting question payload:', payload);

      let response;
      if (formMode === 'create') {
        console.log('Creating question...');
        response = await createQuestion(payload);
      } else if (editingQuestion) {
        console.log('Updating question...', editingQuestion.questionId);
        // For update, need to include option IDs if editing
        const updatePayload = {
          ...payload,
          updationOptionRequests: formData.options?.map((opt) => ({
            optionText: opt.optionText,
            explanationOption: opt.explanationOption || '',
            isCorrect: opt.isCorrect,
            isDeleted: false,
            isActive: true,
          })) || [],
        };
        response = await updateQuestion(editingQuestion.questionId, updatePayload);
      }

      console.log('Submit response:', response);
      
      if (response?.success) {
        console.log('Question created/updated successfully, refreshing list...');
        setIsFormOpen(false);
        setEditingQuestion(null);
        
        // Reset to page 0 first
        changePage(0);
        
        fetchQuestions({
          keyword: searchKeyword || keyword || '',
          page: 0,
          size,
          gradeId: selectedGradeId ?? undefined,
          questionType: filters.type ? String(filters.type) : undefined,
          levelId: filters.difficulty ? Number(filters.difficulty) : undefined,
          lessonId: filters.lessonId ? Number(filters.lessonId) : null,
        });
      } else {
        console.error('Failed to create/update question:', response);
        alert(response?.message || 'Có lỗi xảy ra khi tạo/cập nhật câu hỏi');
      }
    } catch (err) {
      console.error('Error submitting question:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkCreateSuccess = (createdCount: number) => {
    setIsFormOpen(false);
    setEditingQuestion(null);
    changePage(0);
    fetchQuestions({
      keyword: searchKeyword || keyword || '',
      page: 0,
      size,
      gradeId: selectedGradeId ?? undefined,
      questionType: filters.type ? String(filters.type) : undefined,
      levelId: filters.difficulty ? Number(filters.difficulty) : undefined,
      lessonId: filters.lessonId ? Number(filters.lessonId) : null,
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchQuestions({
      keyword: searchKeyword || keyword,
      page,
      size,
      gradeId: selectedGradeId ?? undefined,
      lessonId: filters.lessonId ? Number(filters.lessonId) : null,
    });
    setIsRefreshing(false);
  };

  const handleFilterChange = (newFilters: FilterType) => {
    setFilters(newFilters);
    // Apply filters với questionType và levelId
    fetchQuestions({
      keyword: searchKeyword || keyword,
      page: 0,
      size,
      gradeId: selectedGradeId ?? undefined,
      questionType: newFilters.type ? String(newFilters.type) : undefined,
      levelId: newFilters.difficulty ? Number(newFilters.difficulty) : undefined,
      lessonId: newFilters.lessonId ? Number(newFilters.lessonId) : null,
    });
  };

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    search(keyword);
    changePage(0);
  };

  // API đã filter theo gradeId, không cần filter client-side nữa
  const selectedGrade = useMemo(() => {
    return selectedGradeId !== null && selectedGradeId !== undefined
      ? grades.find((g) => g.gradeId === selectedGradeId) ?? null
      : null;
  }, [grades, selectedGradeId]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ngân hàng câu hỏi</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý và tổ chức câu hỏi cho hệ thống
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-600">Khối lớp</label>
            <select
              className="rounded border border-gray-300 px-3 py-2 text-sm"
              value={selectedGradeId ?? ''}
              onChange={(event) => {
                const value = event.target.value ? Number(event.target.value) : null;
                setSelectedGradeId(value);
                setFilters((prev) => ({ ...prev, lessonId: undefined }));
                changePage(0);
              }}
              disabled={isGradesLoading || grades.length === 0}
            >
              {grades.map((grade) => (
                <option key={grade.gradeId} value={grade.gradeId}>
                  {grade.gradeName}
                </option>
              ))}
            </select>
          </div>
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            variant="outline"
            onClick={handleGenerate}
            className="flex items-center gap-2 border-purple-500 text-purple-600 hover:bg-purple-50"
          >
            <Sparkles className="h-4 w-4" />
            Generate bằng AI
          </Button>
          <Button
            onClick={handleCreate}
            className="flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Thêm câu hỏi
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <QuestionFilters
          filters={filters}
          questionLevels={questionLevels}
          questionTypeDetails={questionTypeDetails}
          lessons={lessons}
          isLessonLoading={isLessonsLoading}
          onFilterChange={handleFilterChange}
          onSearch={handleSearch}
          searchKeyword={searchKeyword}
        />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng câu hỏi</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{total}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Trang hiện tại</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {page + 1} / {totalPages || 1}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Số câu hỏi/trang</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{size}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang tải</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {isLoading ? '...' : 'Xong'}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {(error || metadataError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error || metadataError}</p>
          <Button
            variant="ghost"
            onClick={() => {
              clearError();
            }}
            className="mt-2 text-sm"
          >
            Đóng
          </Button>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-4">
        {selectedGrade ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
              <div className="text-sm font-semibold text-gray-800">
                {selectedGrade.gradeName} (Khối {selectedGrade.gradeLevel})
              </div>
              <div className="text-xs text-gray-500">
                Tổng câu hỏi: {total}
              </div>
            </div>
            <QuestionList
              questions={questions}
              isLoading={isLoading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onRestore={handleRestore}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={changePage}
              onSizeChange={changeSize}
              pageSize={size}
            />
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-600">
            Vui lòng chọn khối lớp để xem danh sách câu hỏi.
          </div>
        )}
      </div>

      {/* Form Modal */}
      <QuestionFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingQuestion(null);
        }}
        onSubmit={handleSubmit}
        mode={formMode}
        question={editingQuestion}
        submitting={submitting}
        questionLevels={questionLevels}
        questionTypeDetails={questionTypeDetails}
        defaultGradeId={selectedGradeId}
        onBulkCreateSuccess={handleBulkCreateSuccess}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {/* Generate Question Modal */}
      <GenerateQuestionModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onSuccess={handleGenerateSuccess}
        defaultGradeId={selectedGradeId}
      />
    </div>
  );
};

