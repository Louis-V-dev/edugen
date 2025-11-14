import React from 'react';
import { Edit, Trash2, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '../../common/Button';
import type { Question } from '../../../types';
import { formatQuestionText } from '../../../utils/questionUtils';

interface QuestionCardProps {
  question: Question;
  index?: number; // Index for displaying "Câu 1, 2, 3..."
  onEdit?: (question: Question) => void;
  onDelete?: (questionId: string) => void;
  onRestore?: (questionId: string) => void;
  onView?: (question: Question) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  onEdit,
  onDelete,
  onRestore,
  onView,
}) => {
  const getQuestionTypeText = (type: string) => {
    switch (type) {
      case 'MULTIPLE_CHOICE':
        return 'Trắc nghiệm';
      case 'ESSAY':
        return 'Tự luận';
      default:
        return type;
    }
  };

  const getLevelText = (level?: { name: string; id: number }) => {
    return level?.name || 'N/A';
  };

  const getLevelColor = (level?: { name: string; id: number }) => {
    if (!level) return 'bg-gray-100 text-gray-800';
    // Map based on level name
    const name = level.name.toLowerCase();
    if (name.includes('nhận biết')) return 'bg-green-100 text-green-800';
    if (name.includes('thông hiểu')) return 'bg-blue-100 text-blue-800';
    if (name.includes('vận dụng cao')) return 'bg-red-100 text-red-800';
    if (name.includes('vận dụng')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`bg-white border rounded-xl p-6 shadow-sm transition-shadow hover:shadow-md ${
      question.isDeleted ? 'opacity-60 border-red-200' : 'border-gray-200'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {index !== undefined && (
              <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                Câu {index + 1}
              </span>
            )}
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(question.level)}`}>
              {getLevelText(question.level)}
            </span>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
              {getQuestionTypeText(question.questionType)}
            </span>
            {question.skillName && (
              <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded border border-purple-200">
                Kỹ năng: {question.skillName}
              </span>
            )}
            {question.isDeleted && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
                Đã xóa
              </span>
            )}
            {question.isActive === false && (
              <span className="text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded">
                Không hoạt động
              </span>
            )}
            {question.status === 'PENDING_APPROVAL' && (
              <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                Chờ duyệt
              </span>
            )}
            {question.status === 'REJECTED' && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded border border-red-200">
                Đã từ chối
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {formatQuestionText(question.questionText)}
          </h3>
          {question.explanationText && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
              {question.explanationText}
            </p>
          )}
        </div>
      </div>

      {/* Options Preview */}
      {question.options && question.options.length > 0 && (
        <div className="mb-4 space-y-2">
          <div className="text-sm font-medium text-gray-700 mb-2">Các lựa chọn:</div>
          {question.options.slice(0, 3).map((option, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 p-2 rounded text-sm ${
                option.isCorrect ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
              }`}
            >
              {option.isCorrect ? (
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
              )}
              <span className={option.isCorrect ? 'text-green-900 font-medium' : 'text-gray-700'}>
                {option.optionText}
              </span>
            </div>
          ))}
          {question.options.length > 3 && (
            <div className="text-xs text-gray-500 pl-6">
              và {question.options.length - 3} lựa chọn khác...
            </div>
          )}
        </div>
      )}

      {/* Metadata */}
      <div className="flex items-center justify-between text-xs text-gray-500 mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-4 flex-wrap">
          {question.skillName && (
            <span className="font-medium text-purple-700">Kỹ năng: {question.skillName}</span>
          )}
          {question.points && (
            <span className="font-medium text-gray-700">{question.points} điểm</span>
          )}
          <span>Tạo: {formatDate(question.createdAt)}</span>
          {question.updatedAt !== question.createdAt && (
            <span>Cập nhật: {formatDate(question.updatedAt)}</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2">
        {onView && (question.status === 'PENDING_APPROVAL' || question.status === 'REJECTED') && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(question)}
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
          >
            Xem và duyệt
          </Button>
        )}
        {onView && question.status !== 'PENDING_APPROVAL' && question.status !== 'REJECTED' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onView(question)}
            className="text-gray-600 hover:text-primary-600"
          >
            Xem chi tiết
          </Button>
        )}
        {question.isDeleted ? (
          onRestore && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRestore(question.questionId)}
              className="text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Khôi phục
            </Button>
          )
        ) : (
          <>
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(question)}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <Edit className="h-4 w-4 mr-1" />
                Sửa
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(question.questionId)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Xóa
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
