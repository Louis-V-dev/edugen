import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { QuillEditor } from '../../common/QuillEditor';
import { useSkills } from '../../../hooks/useSkills';
import type { Passage } from '../../../types';

interface PassageFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; content: string; skillId?: number }) => Promise<void>;
  mode: 'create' | 'edit';
  passage?: Passage | null;
  submitting: boolean;
}

export const PassageFormModal: React.FC<PassageFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  mode,
  passage,
  submitting,
}) => {
  const { skills, isLoading: isSkillsLoading } = useSkills();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    skillId: undefined as number | undefined,
  });

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && passage) {
        setFormData({
          title: passage.title || '',
          content: passage.content || '',
          skillId: passage.skillId || undefined,
        });
      } else {
        setFormData({
          title: '',
          content: '',
          skillId: undefined,
        });
      }
    }
  }, [isOpen, mode, passage]);

  const handleChange = (field: 'title' | 'content' | 'skillId', value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('Vui lòng nhập tiêu đề bài đọc');
      return;
    }

    if (!formData.content.trim()) {
      alert('Vui lòng nhập nội dung bài đọc');
      return;
    }

    await onSubmit({
      title: formData.title.trim(),
      content: formData.content,
      skillId: formData.skillId,
    });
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
                {mode === 'create' ? 'Thêm bài đọc mới' : 'Chỉnh sửa bài đọc'}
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
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="Nhập tiêu đề bài đọc..."
                    required
                  />
                </div>

                {/* Skill */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kỹ năng
                  </label>
                  <select
                    value={formData.skillId ?? ''}
                    onChange={(e) => {
                      const value = e.target.value ? Number(e.target.value) : undefined;
                      handleChange('skillId', value);
                    }}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">{isSkillsLoading ? 'Đang tải...' : 'Chọn kỹ năng (tùy chọn)'}</option>
                    {skills.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.displayName ?? skill.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Content */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung bài đọc <span className="text-red-500">*</span>
                  </label>
                  <QuillEditor
                    value={formData.content}
                    onChange={(content) => handleChange('content', content)}
                    placeholder="Nhập nội dung bài đọc..."
                    height={400}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={submitting}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Đang lưu...' : mode === 'create' ? 'Tạo mới' : 'Cập nhật'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

