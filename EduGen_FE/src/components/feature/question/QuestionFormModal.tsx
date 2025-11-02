import { useEffect, useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { ImageUpload } from '../../common/ImageUpload';
import { useCloudinary } from '../../../hooks/useCloudinary';
import type { Question, QuestionForm, LevelResponse, QuestionTypeDetail } from '../../../types';

interface QuestionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: QuestionForm) => Promise<void>;
  mode: 'create' | 'edit';
  question?: Question | null;
  submitting: boolean;
  questionLevels: LevelResponse[];
  questionTypeDetails: QuestionTypeDetail[];
}

export const QuestionFormModal: React.FC<QuestionFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  mode,
  question,
  submitting,
  questionLevels,
  questionTypeDetails,
}) => {
  const { upload, isUploading } = useCloudinary();
  const [formData, setFormData] = useState<QuestionForm>({
    questionType: '',
    questionText: '',
    explanationText: '',
    imgUrl: '',
    levelId: 0,
    options: [],
  });
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setUploadError('');
      setSelectedImageFile(null);
      if (mode === 'edit' && question) {
        setFormData({
          questionType: question.questionType || '',
          questionText: question.questionText || '',
          explanationText: question.explanationText || '',
          imgUrl: question.imgUrl || '',
          levelId: question.level?.id || 0,
          options: question.options?.map(opt => ({
            optionText: opt.optionText || '',
            explanationOption: opt.explanationOption || '',
            isCorrect: opt.isCorrect || false,
          })) || [],
        });
      } else {
        setFormData({
          questionType: '',
          questionText: '',
          explanationText: '',
          imgUrl: '',
          levelId: 0,
          options: [],
        });
      }
    }
  }, [isOpen, mode, question]);

  const handleChange = (field: keyof QuestionForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleOptionChange = (index: number, field: 'optionText' | 'explanationOption' | 'isCorrect', value: any) => {
    setFormData(prev => {
      const newOptions = [...(prev.options || [])];
      if (!newOptions[index]) {
        newOptions[index] = { optionText: '', explanationOption: '', isCorrect: false };
      }
      (newOptions[index] as any)[field] = value;
      return { ...prev, options: newOptions };
    });
  };

  const handleAddOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...(prev.options || []), { optionText: '', explanationOption: '', isCorrect: false }],
    }));
  };

  const handleRemoveOption = (index: number) => {
    setFormData(prev => {
      const newOptions = [...(prev.options || [])];
      newOptions.splice(index, 1);
      return { ...prev, options: newOptions };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.questionText.trim()) {
      alert('Vui lòng nhập nội dung câu hỏi');
      return;
    }
    if (!formData.questionType) {
      alert('Vui lòng chọn loại câu hỏi');
      return;
    }
    if (!formData.levelId || formData.levelId === 0) {
      alert('Vui lòng chọn mức độ');
      return;
    }
    const selectedType = questionTypeDetails.find(t => t.name === formData.questionType);
    const needsOptions = selectedType?.requiresOptions || false;
    
    if (needsOptions && (!formData.options || formData.options.length < 2)) {
      alert(`${selectedType?.displayName || 'Loại câu hỏi này'} cần ít nhất 2 lựa chọn`);
      return;
    }
    if (needsOptions && !formData.options?.some(opt => opt.isCorrect)) {
      alert(`${selectedType?.displayName || 'Loại câu hỏi này'} cần ít nhất 1 đáp án đúng`);
      return;
    }


    let finalImgUrl = formData.imgUrl;
    if (selectedImageFile) {
      const uploadedUrl = await upload(selectedImageFile, 'questions');
      if (!uploadedUrl) {
        setUploadError('Tải ảnh lên thất bại');
        return;
      }
      finalImgUrl = uploadedUrl;
    }

    await onSubmit({ ...formData, imgUrl: finalImgUrl });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {mode === 'create' ? 'Thêm câu hỏi mới' : 'Chỉnh sửa câu hỏi'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                {/* Question Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại câu hỏi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.questionType}
                    onChange={(e) => handleChange('questionType', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Chọn loại câu hỏi</option>
                    {questionTypeDetails.map((type) => (
                      <option key={type.name} value={type.name}>
                        {type.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mức độ <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.levelId || ''}
                    onChange={(e) => handleChange('levelId', parseInt(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value={0}>Chọn mức độ</option>
                    {questionLevels.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Question Text */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung câu hỏi <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.questionText}
                    onChange={(e) => handleChange('questionText', e.target.value)}
                    placeholder="Nhập nội dung câu hỏi..."
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
                    required
                  />
                </div>

                {/* Explanation Text */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giải thích
                  </label>
                  <textarea
                    value={formData.explanationText}
                    onChange={(e) => handleChange('explanationText', e.target.value)}
                    placeholder="Nhập giải thích cho câu hỏi..."
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[80px]"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hình ảnh (tùy chọn)
                  </label>
                  <ImageUpload
                    value={selectedImageFile || formData.imgUrl}
                    onChange={(file) => setSelectedImageFile(file)}
                    onError={(error) => setUploadError(error)}
                  />
                  {uploadError && (
                    <p className="mt-1 text-sm text-red-600">{uploadError}</p>
                  )}
                </div>

                {/* Options - Only for question types that require options */}
                {(() => {
                  const selectedType = questionTypeDetails.find(t => t.name === formData.questionType);
                  return selectedType?.requiresOptions || false;
                })() && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Các lựa chọn <span className="text-red-500">*</span>
                      </label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddOption}
                        className="flex items-center gap-1"
                      >
                        <Plus className="h-4 w-4" />
                        Thêm lựa chọn
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {formData.options?.map((option, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-sm font-medium text-gray-700">
                              Lựa chọn {index + 1}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveOption(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs text-gray-600 mb-1">
                                Nội dung lựa chọn <span className="text-red-500">*</span>
                              </label>
                              <Input
                                value={option.optionText}
                                onChange={(e) => handleOptionChange(index, 'optionText', e.target.value)}
                                placeholder="Nhập nội dung lựa chọn..."
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-xs text-gray-600 mb-1">
                                Giải thích
                              </label>
                              <textarea
                                value={option.explanationOption}
                                onChange={(e) => handleOptionChange(index, 'explanationOption', e.target.value)}
                                placeholder="Giải thích cho lựa chọn này..."
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[60px]"
                              />
                            </div>

                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`isCorrect-${index}`}
                                checked={option.isCorrect}
                                onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <label htmlFor={`isCorrect-${index}`} className="text-sm text-gray-700">
                                Đáp án đúng
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}

                      {(!formData.options || formData.options.length === 0) && (
                        <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                          <p className="text-sm">Chưa có lựa chọn nào</p>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleAddOption}
                            className="mt-2"
                          >
                            Thêm lựa chọn đầu tiên
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={submitting}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={submitting || isUploading}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {isUploading ? 'Đang tải ảnh...' : submitting ? 'Đang lưu...' : mode === 'create' ? 'Tạo câu hỏi' : 'Cập nhật'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

