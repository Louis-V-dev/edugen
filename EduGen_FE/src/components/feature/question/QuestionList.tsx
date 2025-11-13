import { ChevronLeft, ChevronRight } from 'lucide-react';
import { QuestionCard } from './QuestionCard';
import { Button } from '../../common/Button';
import type { Question } from '../../../types';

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

  return (
    <div className="space-y-4">
      {/* Questions */}
      <div className="space-y-4">
        {questions.map((question, index) => (
          <QuestionCard
            key={question.questionId}
            question={question}
            index={currentPage * pageSize + index}
            onView={onView ? () => onView(question) : undefined}
            onEdit={() => onEdit(question)}
            onDelete={() => onDelete(question.questionId)}
            onRestore={onRestore ? () => onRestore(question.questionId) : undefined}
          />
        ))}
      </div>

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

