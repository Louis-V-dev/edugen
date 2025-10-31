import React from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Clock, Edit, Eye, Trash2, Copy } from 'lucide-react';

interface QuestionCardProps {
  id: string;
  question: string;
  type: 'multiple_choice' | 'true_false' | 'essay' | 'fill_blank';
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
  grade: string;
  timeLimit?: number;
  points?: number;
  createdAt: string;
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  id,
  question,
  type,
  difficulty,
  subject,
  grade,
  timeLimit,
  points,
  createdAt,
  onEdit,
  onView,
  onDelete,
  onDuplicate
}) => {
  const getTypeText = (type: string) => {
    switch (type) {
      case 'multiple_choice':
        return 'Trắc nghiệm';
      case 'true_false':
        return 'Đúng/Sai';
      case 'essay':
        return 'Tự luận';
      case 'fill_blank':
        return 'Điền từ';
      default:
        return 'Không xác định';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'Dễ';
      case 'medium':
        return 'Trung bình';
      case 'hard':
        return 'Khó';
      default:
        return 'Không xác định';
    }
  };

  return (
    <Card hover className="h-full">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm font-medium text-primary-600">{getTypeText(type)}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(difficulty)}`}>
                {getDifficultyText(difficulty)}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-3">
              {question}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{subject}</span>
              <span>•</span>
              <span>Lớp {grade}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            {timeLimit && (
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{timeLimit} phút</span>
              </div>
            )}
            {points && (
              <div className="flex items-center space-x-1">
                <span className="font-medium">{points} điểm</span>
              </div>
            )}
          </div>
          
          <div className="text-sm text-gray-500">
            Tạo lúc: {new Date(createdAt).toLocaleDateString('vi-VN')}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-4">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView?.(id)}
              className="text-gray-600 hover:text-primary-600"
            >
              <Eye className="h-4 w-4 mr-1" />
              Xem
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(id)}
              className="text-gray-600 hover:text-primary-600"
            >
              <Edit className="h-4 w-4 mr-1" />
              Sửa
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDuplicate?.(id)}
              className="text-gray-600 hover:text-primary-600"
            >
              <Copy className="h-4 w-4 mr-1" />
              Sao chép
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete?.(id)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};
