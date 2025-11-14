import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { QuestionCard } from './QuestionCard';
import { Button } from '../../common/Button';
import type { Question } from '../../../types';

interface LessonGroup {
  lessonId?: number;
  lessonName: string;
  topicName?: string | null;
  gradeName?: string;
  questions: Question[];
}

interface QuestionListProps {
  questions: Question[];
  isLoading: boolean;
  onEdit: (question: Question) => void;
  onDelete: (questionId: number) => void;
  onRestore?: (questionId: number) => void;
  onView?: (question: Question) => void;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onSizeChange?: (size: number) => void;
  pageSize?: number;
}

export const QuestionList = ({
  questions,
  isLoading,
  onEdit,
  onDelete,
  onRestore,
  onView,
  currentPage = 0,
  totalPages = 1,
  onPageChange,
  onSizeChange,
  pageSize = 10,
}: QuestionListProps) => {
  const [viewMode, setViewMode] = useState<'standalone' | 'passage'>('standalone');

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="animate-pulse bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="h-5 bg-gray-200 rounded w-1/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded w-5/6" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-6 bg-gray-200 rounded w-16" />
              <div className="h-6 bg-gray-200 rounded w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-500">
        <p className="text-lg font-medium mb-2">Chưa có câu hỏi nào phù hợp</p>
        <p className="text-sm">Hãy điều chỉnh từ khóa tìm kiếm hoặc tạo câu hỏi mới để bắt đầu.</p>
      </div>
    );
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages && onPageChange) {
      onPageChange(newPage);
    }
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = parseInt(e.target.value, 10);
    if (onSizeChange) {
      onSizeChange(newSize);
    }
  };

  const lessonGroups: LessonGroup[] = Array.from(
    questions.reduce<Map<number | string, LessonGroup>>((map, question) => {
      const key = question.lessonId ?? 'unassigned';
      if (!map.has(key)) {
        map.set(key, {
          lessonId: question.lessonId,
          lessonName: question.lessonName || 'Chưa gắn bài học',
          topicName: question.topicName,
          gradeName: question.gradeName,
          questions: [],
        });
      }
      map.get(key)!.questions.push(question);
      return map;
    }, new Map<number | string, LessonGroup>()).values(),
  );

  let runningIndex = currentPage * pageSize;
  const getNextIndex = () => {
    const value = runningIndex;
    runningIndex += 1;
    return value;
  };

  // Mảng màu sắc cho mỗi lesson
  const lessonColors = [
    { bg: 'bg-blue-50', border: 'border-blue-200', header: 'bg-blue-100', text: 'text-blue-900' },
    { bg: 'bg-emerald-50', border: 'border-emerald-200', header: 'bg-emerald-100', text: 'text-emerald-900' },
    { bg: 'bg-amber-50', border: 'border-amber-200', header: 'bg-amber-100', text: 'text-amber-900' },
    { bg: 'bg-purple-50', border: 'border-purple-200', header: 'bg-purple-100', text: 'text-purple-900' },
    { bg: 'bg-pink-50', border: 'border-pink-200', header: 'bg-pink-100', text: 'text-pink-900' },
    { bg: 'bg-indigo-50', border: 'border-indigo-200', header: 'bg-indigo-100', text: 'text-indigo-900' },
    { bg: 'bg-rose-50', border: 'border-rose-200', header: 'bg-rose-100', text: 'text-rose-900' },
    { bg: 'bg-cyan-50', border: 'border-cyan-200', header: 'bg-cyan-100', text: 'text-cyan-900' },
  ];

  return (
    <div className="space-y-8">
      {lessonGroups.map((group, groupIndex) => {
        const standaloneQuestions = group.questions.filter((question) => !question.passageId);
        const passageGroups = Array.from(
          group.questions
            .filter((question) => question.passageId)
            .reduce<
              Map<
                number | string,
                {
                  passageId?: number;
                  passageTitle?: string;
                  passageContent?: string;
                  skillName?: string;
                  questions: Question[];
                }
              >
            >((map, question) => {
              const key = question.passageId ?? `temp-${question.questionId}`;
              if (!map.has(key)) {
                map.set(key, {
                  passageId: question.passageId,
                  passageTitle: question.passageTitle,
                  passageContent: question.passageContent,
                  skillName: question.skillName,
                  questions: [],
                });
              }
              map.get(key)!.questions.push(question);
              return map;
            }, new Map<number | string, {
              passageId?: number;
              passageTitle?: string;
              passageContent?: string;
              skillName?: string;
              questions: Question[];
            }>())
            .values(),
        );

        const colorScheme = lessonColors[groupIndex % lessonColors.length];

        return (
          <section
            key={`lesson-group-${group.lessonId ?? `unassigned-${groupIndex}`}`}
            className={`space-y-5 rounded-2xl border-2 ${colorScheme.border} ${colorScheme.bg} p-6 shadow-md`}
          >
            <div className={`flex flex-wrap items-start justify-between gap-4 border-b ${colorScheme.border} pb-4 ${colorScheme.header} -mx-6 -mt-6 px-6 pt-4 rounded-t-2xl`}>
              <div className="space-y-1">
                <p className={`text-lg font-semibold ${colorScheme.text}`}>{group.lessonName}</p>
                <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                  {group.topicName && (
                    <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 font-medium text-sky-700">
                      Chủ đề: {group.topicName}
                    </span>
                  )}
                  {group.gradeName && (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                      Khối: {group.gradeName}
                    </span>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                {group.questions.length} câu hỏi
              </span>
            </div>

            {/* Toggle buttons */}
            <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
              <button
                onClick={() => setViewMode('standalone')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  viewMode === 'standalone'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>Câu hỏi riêng biệt</span>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                  viewMode === 'standalone'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {standaloneQuestions.length}
                </span>
              </button>
              <button
                onClick={() => setViewMode('passage')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  viewMode === 'passage'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>Câu hỏi theo bài đọc</span>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                  viewMode === 'passage'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {passageGroups.length}
                </span>
              </button>
            </div>

            {/* Content based on view mode */}
            <div className="space-y-4">
              {viewMode === 'standalone' ? (
                <>
                  {standaloneQuestions.length > 0 ? (
                    <div className="space-y-4">
                      {standaloneQuestions.map((question) => {
                        const displayIndex = getNextIndex();
                        return (
                          <QuestionCard
                            key={question.questionId}
                            question={question}
                            index={displayIndex}
                            onView={onView ? () => onView(question) : undefined}
                            onEdit={() => onEdit(question)}
                            onDelete={() => onDelete(question.questionId)}
                            onRestore={onRestore ? () => onRestore(question.questionId) : undefined}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
                      Chưa có câu hỏi riêng biệt nào cho bài học này.
                    </div>
                  )}
                </>
              ) : (
                <>
                  {passageGroups.length > 0 ? (
                    <div className="space-y-4">
                      {passageGroups.map((passageGroup, passageIndex) => (
                        <div
                          key={`passage-${passageGroup.passageId ?? `${groupIndex}-${passageIndex}`}`}
                          className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                {passageGroup.passageTitle || 'Bài đọc chưa đặt tên'}
                              </p>
                              {passageGroup.skillName && (
                                <span className="text-xs text-gray-500">Kỹ năng: {passageGroup.skillName}</span>
                              )}
                            </div>
                            <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-gray-600">
                              {passageGroup.questions.length} câu
                            </span>
                          </div>
                          {passageGroup.passageContent && (
                            <div
                              className="mt-3 rounded-lg border border-gray-100 bg-white p-3 text-xs text-gray-600 line-clamp-3 prose prose-sm max-w-none"
                              dangerouslySetInnerHTML={{ __html: passageGroup.passageContent }}
                            />
                          )}
                          <div className="mt-3 space-y-3">
                            {passageGroup.questions.map((question) => {
                              const displayIndex = getNextIndex();
                              return (
                                <QuestionCard
                                  key={question.questionId}
                                  question={question}
                                  index={displayIndex}
                                  onView={onView ? () => onView(question) : undefined}
                                  onEdit={() => onEdit(question)}
                                  onDelete={() => onDelete(question.questionId)}
                                  onRestore={onRestore ? () => onRestore(question.questionId) : undefined}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
                      Bài học chưa có câu hỏi nào gắn với bài đọc.
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        );
      })}

      {/* Pagination */}
      {(onPageChange || onSizeChange) && (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Hiển thị</span>
            {onSizeChange && (
              <select
                value={pageSize}
                onChange={handleSizeChange}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            )}
            <span className="text-sm text-gray-600">câu hỏi/trang</span>
          </div>

          {onPageChange && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Trước
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i;
                  } else if (currentPage < 3) {
                    pageNum = i;
                  } else if (currentPage > totalPages - 3) {
                    pageNum = totalPages - 5 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "primary" : "outline"}
                      onClick={() => handlePageChange(pageNum)}
                      className="min-w-[40px]"
                    >
                      {pageNum + 1}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="flex items-center gap-1"
              >
                Sau
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

