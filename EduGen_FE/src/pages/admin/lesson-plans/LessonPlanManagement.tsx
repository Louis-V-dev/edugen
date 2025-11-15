import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCcw, Sparkles } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { LessonPlanFilters } from '../../../components/feature/lesson-plan/LessonPlanFilters';
import { LessonPlanList } from '../../../components/feature/lesson-plan/LessonPlanList';
import { LessonPlanFormModal } from '../../../components/feature/lesson-plan/LessonPlanFormModal';
import { LessonPlanPreviewModal } from '../../../components/feature/lesson-plan/LessonPlanPreviewModal';
import { GenerateLessonPlanModal } from '../../../components/feature/lesson-plan/GenerateLessonPlanModal';
import { useLessonPlans } from '../../../hooks/useLessonPlans';
import { useLessons } from '../../../hooks/useLessons';
import { useGrades } from '../../../hooks/useGrades';
import { useCurriculums } from '../../../hooks/useCurriculums';
import { buildLessonPlanPayload } from '../../../utils/lessonPlans';
import type { LessonPlan, LessonPlanForm, LessonPlanFilters as FilterType, Grade } from '../../../types';

export const LessonPlanManagement = () => {
  const {
    lessonPlans,
    fetchLessonPlans,
    fetchLessonPlan,
    createLessonPlan,
    updateLessonPlan,
    deleteLessonPlan,
    filters,
    isLoading,
    error,
    total,
    page,
    limit,
    totalPages,
    applyFilters,
    changePage,
    clearError,
  } = useLessonPlans();

  const { lessons, isLoading: isLessonsLoading, error: lessonsError, fetchLessons, clearError: clearLessonsError } = useLessons();
  const { grades: gradeResponses, isLoading: isGradesLoading, error: gradesError, fetchGrades, clearError: clearGradesError } = useGrades();
  const { curriculums, isLoading: isCurriculumsLoading, error: curriculumsError, fetchCurriculums, clearError: clearCurriculumsError } = useCurriculums();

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
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null);
  const [previewPlan, setPreviewPlan] = useState<LessonPlan | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const gradeFilter = filters.gradeId ?? '';
  const statusFilter = filters.status ?? '';

  const currentParams = useMemo(() => ({
    page,
    limit,
    grade: gradeFilter ? String(gradeFilter) : undefined,
    status: statusFilter || undefined,
  }), [page, limit, gradeFilter, statusFilter]);

  useEffect(() => {
    void fetchLessonPlans(currentParams);
  }, [fetchLessonPlans, currentParams]);

  useEffect(() => {
    void fetchGrades();
    void fetchCurriculums();
  }, [fetchGrades, fetchCurriculums]);

  useEffect(() => {
    // Fetch tất cả bài học (không filter) để có đầy đủ dữ liệu cho dropdown
    void fetchLessons();
  }, [fetchLessons]);

  const handleApplyFilters = (nextFilters: FilterType) => {
    applyFilters(nextFilters);
  };

  const handleResetFilters = () => {
    applyFilters({});
  };

  const openCreateModal = () => {
    setFormMode('create');
    setEditingPlan(null);
    setIsFormOpen(true);
  };

  const openEditModal = async (plan: LessonPlan) => {
    setFormMode('edit');
    setSubmitting(true);
    try {
      const response = await fetchLessonPlan(plan.id);
      if (response.success && response.data) {
        setEditingPlan(response.data);
        setIsFormOpen(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePreview = useCallback(async (plan: LessonPlan) => {
    const response = await fetchLessonPlan(plan.id);
    if (response.success && response.data) {
      setPreviewPlan(response.data);
    }
  }, [fetchLessonPlan]);

  const handleFormSubmit = async (formValues: LessonPlanForm) => {
    try {
      setSubmitting(true);
      const payload = buildLessonPlanPayload(formValues);

      if (formMode === 'create') {
        const result = await createLessonPlan(payload);
        if (!result.success) {
          return;
        }
      } else if (editingPlan) {
        const result = await updateLessonPlan(editingPlan.id, payload);
        if (!result.success) {
          return;
        }
      }

      setIsFormOpen(false);
      setEditingPlan(null);
      await fetchLessonPlans(currentParams);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (plan: LessonPlan) => {
    const confirmed = window.confirm(`Bạn có chắc chắn muốn xóa giáo án "${plan.title}"?`);
    if (!confirmed) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await deleteLessonPlan(plan.id);
      if (response.success) {
        await fetchLessonPlans(currentParams);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchLessonPlans(currentParams);
      await fetchGrades();
      await fetchLessons();
    } finally {
      setIsRefreshing(false);
    }
  };

  const isBusy = isLoading || submitting;

  return (
    <div className="space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Quản lý giáo án</h1>
          <p className="text-sm text-gray-500">Theo dõi, tạo mới và cập nhật giáo án một cách trực quan.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleRefresh} loading={isRefreshing}>
            <RefreshCcw className="h-4 w-4 mr-1" />
            Làm mới
          </Button>
          <Button variant="outline" onClick={() => setIsGenerateModalOpen(true)}>
            <Sparkles className="h-4 w-4 mr-1" />
            Tạo bằng AI
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4 mr-1" />
            Tạo giáo án
          </Button>
        </div>
      </header>

      {(error || lessonsError || gradesError || curriculumsError) && (
        <div className="border border-red-200 bg-red-50 text-red-700 rounded-lg px-4 py-3 flex items-start justify-between">
          <div>
            <p className="font-medium">Không thể tải dữ liệu</p>
            <p className="text-sm">{error || lessonsError || gradesError || curriculumsError}</p>
          </div>
          <Button variant="ghost" onClick={() => {
            clearError();
            clearLessonsError();
            clearGradesError();
            clearCurriculumsError();
          }}>
            Đóng
          </Button>
        </div>
      )}

      <LessonPlanFilters
        filters={filters}
        grades={grades}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        isLoading={isBusy || isLessonsLoading || isGradesLoading}
      />

      <section className="space-y-4">
        <LessonPlanList
          lessonPlans={lessonPlans}
          isLoading={isLoading && !lessonPlans.length}
          onView={handlePreview}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600">
          <span>
            Hiển thị {lessonPlans.length} / {total} giáo án
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={page <= 1 || isBusy}
              onClick={() => changePage(Math.max(page - 1, 1))}
            >
              Trang trước
            </Button>
            <span className="px-3 py-1 bg-gray-100 rounded-lg">
              Trang {page} / {Math.max(totalPages, 1)}
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={page >= totalPages || isBusy}
              onClick={() => changePage(Math.min(page + 1, Math.max(totalPages, 1)))}
            >
              Trang sau
            </Button>
          </div>
        </div>
      </section>

      <LessonPlanFormModal
        open={isFormOpen}
        mode={formMode}
        defaultLessonPlan={editingPlan}
        grades={grades}
        lessons={lessons}
        curriculums={curriculums}
        submitting={submitting}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPlan(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <LessonPlanPreviewModal
        open={Boolean(previewPlan)}
        lessonPlan={previewPlan}
        onClose={() => setPreviewPlan(null)}
      />

      <GenerateLessonPlanModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onSuccess={async (lessonPlanId: string) => {
          // Refresh the lesson plans list
          await fetchLessonPlans(currentParams);
          // Fetch and open the newly created lesson plan details
          const response = await fetchLessonPlan(lessonPlanId);
          if (response.success && response.data) {
            setPreviewPlan(response.data);
          }
        }}
        defaultGradeId={gradeFilter ? Number(gradeFilter) : undefined}
      />
    </div>
  );
};

