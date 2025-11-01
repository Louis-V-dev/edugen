import { useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { QuestionFilters } from '../../../components/feature/question/QuestionFilters';
import { QuestionList } from '../../../components/feature/question/QuestionList';
import { QuestionFormModal } from '../../../components/feature/question/QuestionFormModal';
import { useQuestions } from '../../../hooks/useQuestions';
import { apiClient } from '../../../services/api';
import type { Question, QuestionForm, QuestionFilters as FilterType, LevelResponse } from '../../../types';

export const QuestionManagement = () => {
  const {
    questions,
    fetchQuestions,
    fetchQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    restoreQuestion,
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

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filters, setFilters] = useState<FilterType>({});
  const [searchKeyword, setSearchKeyword] = useState('');
  const [questionLevels, setQuestionLevels] = useState<LevelResponse[]>([]);
  const [questionTypes, setQuestionTypes] = useState<string[]>([]);

  // Load metadata
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [levelsRes, typesRes] = await Promise.all([
          apiClient.getQuestionLevels(),
          apiClient.getQuestionTypes(),
        ]);
        if (levelsRes.success && levelsRes.data) {
          setQuestionLevels(levelsRes.data);
        }
        if (typesRes.success && typesRes.data) {
          setQuestionTypes(typesRes.data);
        }
      } catch (err) {
        console.error('Error loading metadata:', err);
      }
    };
    loadMetadata();
  }, []);

  // Fetch questions when filters or pagination change
  useEffect(() => {
    console.log('useEffect triggered - fetching questions:', { page, size, searchKeyword, keyword });
    fetchQuestions({ keyword: searchKeyword || keyword || '', page, size });
  }, [page, size, searchKeyword, keyword, fetchQuestions]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingQuestion(null);
    setIsFormOpen(true);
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

  const handleDelete = async (questionId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) {
      const response = await deleteQuestion(questionId);
      if (response.success) {
        // Success handled by toast
      }
    }
  };

  const handleRestore = async (questionId: string) => {
    const response = await restoreQuestion(questionId);
    if (response.success) {
      // Success handled by toast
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
        
        // Force refresh immediately and then again after delay to ensure data is visible
        fetchQuestions({ keyword: searchKeyword || keyword || '', page: 0, size });
        
        setTimeout(() => {
          console.log('Second refresh after delay');
          fetchQuestions({ keyword: searchKeyword || keyword || '', page: 0, size });
        }, 500);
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

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchQuestions({ keyword: searchKeyword || keyword, page, size });
    setIsRefreshing(false);
  };

  const handleFilterChange = (newFilters: FilterType) => {
    setFilters(newFilters);
    // Apply filters (can be implemented with additional API params)
    fetchQuestions({ keyword: searchKeyword || keyword, page: 0, size });
  };

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    search(keyword);
    changePage(0);
  };

  const filteredQuestions = useMemo(() => {
    let result = questions;

    // Apply client-side filters if needed
    if (filters.type) {
      result = result.filter(q => q.questionType === filters.type);
    }
    if (filters.difficulty) {
      result = result.filter(q => q.level?.id?.toString() === filters.difficulty);
    }

    return result;
  }, [questions, filters]);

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
        <div className="flex gap-3">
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
          questionTypes={questionTypes}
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

      {/* Question List */}
      <QuestionList
        questions={filteredQuestions}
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
        questionTypes={questionTypes}
      />
    </div>
  );
};

