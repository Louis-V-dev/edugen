import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { notify } from '../../common/Toast';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Plus, Trash2 } from 'lucide-react';
import type { SettingsResponse, TestimonialContent } from '../../../types';

interface TestimonialsSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const TestimonialsSettingsEditor: React.FC<TestimonialsSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [testimonials, setTestimonials] = useState<TestimonialContent[]>([]);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('testimonials');
      if (data) {
        setSettings(data);
        const content = JSON.parse(data.contentJson || '[]');
        setTestimonials(Array.isArray(content) ? content : []);
      } else {
        // Set defaults
        setTestimonials([
          {
            name: 'Cô Nguyễn Thị Lan',
            role: 'Giáo viên Văn - THPT Lê Quý Đôn',
            content: 'EduGen giúp tôi tiết kiệm rất nhiều thời gian trong việc soạn giáo án. Giao diện thân thiện và dễ sử dụng.',
            rating: 5,
          },
          {
            name: 'Thầy Trần Văn Minh',
            role: 'Giáo viên Văn - THCS Nguyễn Du',
            content: 'Ngân hàng câu hỏi rất phong phú, giúp tôi có nhiều lựa chọn để tạo bài kiểm tra cho học sinh.',
            rating: 5,
          },
        ]);
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchSettingBySectionKey]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    try {
      await onSave('testimonials', JSON.stringify(testimonials));
    } catch (err) {
      console.error('Error saving:', err);
    }
  };

  const addTestimonial = () => {
    setTestimonials([...testimonials, { name: '', role: '', content: '', rating: 5 }]);
  };

  const removeTestimonial = (index: number) => {
    setTestimonials(testimonials.filter((_, i) => i !== index));
  };

  const updateTestimonial = (index: number, field: keyof TestimonialContent, value: string | number) => {
    const updated = [...testimonials];
    updated[index] = { ...updated[index], [field]: value };
    setTestimonials(updated);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Chỉnh sửa Phản hồi
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật danh sách phản hồi từ giáo viên
        </p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-gray-900">Danh sách phản hồi</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={addTestimonial}
          >
            <Plus className="h-4 w-4 mr-1" />
            Thêm phản hồi
          </Button>
        </div>
        <div className="space-y-4">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-700">Phản hồi #{index + 1}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeTestimonial(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên
                  </label>
                  <Input
                    value={testimonial.name}
                    onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
                    placeholder="Tên người phản hồi..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vai trò
                  </label>
                  <Input
                    value={testimonial.role}
                    onChange={(e) => updateTestimonial(index, 'role', e.target.value)}
                    placeholder="Giáo viên Văn - THPT..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nội dung
                  </label>
                  <textarea
                    value={testimonial.content}
                    onChange={(e) => updateTestimonial(index, 'content', e.target.value)}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Nội dung phản hồi..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Đánh giá (1-5)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={testimonial.rating}
                    onChange={(e) => updateTestimonial(index, 'rating', parseInt(e.target.value))}
                    placeholder="5"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Đang lưu...' : 'Lưu'}
        </Button>
      </div>
    </div>
  );
};

