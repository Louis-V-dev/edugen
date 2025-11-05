import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Plus, Trash2 } from 'lucide-react';
import type { FeaturesSection } from '../../../types';

interface FeaturesSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const FeaturesSettingsEditor: React.FC<FeaturesSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [isLoading, setIsLoading] = useState(true);
  
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionDescription, setSectionDescription] = useState('');
  const [features, setFeatures] = useState<Array<{ icon: string; title: string; description: string }>>([]);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('features');
      if (data) {
        const content = JSON.parse(data.contentJson || '{}') as FeaturesSection;
        setSectionTitle(content.sectionTitle || '');
        setSectionDescription(content.sectionDescription || '');
        setFeatures(Array.isArray(content.features) ? content.features : []);
      } else {
        // Set defaults
        setSectionTitle('Tính năng nổi bật');
        setSectionDescription('Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả');
        setFeatures([
          {
            icon: 'FileText',
            title: 'Tạo giáo án thông minh',
            description: 'Hỗ trợ tạo giáo án chi tiết với các bước giảng dạy rõ ràng, phù hợp với chương trình học.',
          },
          {
            icon: 'HelpCircle',
            title: 'Ngân hàng câu hỏi',
            description: 'Kho câu hỏi phong phú với nhiều dạng bài tập từ cơ bản đến nâng cao cho học sinh luyện tập.',
          },
          {
            icon: 'Users',
            title: 'Quản lý lớp học',
            description: 'Theo dõi tiến độ học tập của học sinh và quản lý thông tin lớp học một cách hiệu quả.',
          },
          {
            icon: 'Clock',
            title: 'Tiết kiệm thời gian',
            description: 'Tự động hóa các công việc lặp đi lặp lại, giúp giáo viên tập trung vào giảng dạy.',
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
      const content: FeaturesSection = {
        sectionTitle,
        sectionDescription,
        features,
      };
      await onSave('features', JSON.stringify(content));
    } catch (err) {
      console.error('Error saving:', err);
    }
  };

  const addFeature = () => {
    setFeatures([...features, { icon: '', title: '', description: '' }]);
  };

  const removeFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const updateFeature = (index: number, field: string, value: string) => {
    const updated = [...features];
    updated[index] = { ...updated[index], [field]: value };
    setFeatures(updated);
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
          Chỉnh sửa Tính năng
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật danh sách tính năng hiển thị trên trang chủ
        </p>
      </div>

      {/* Section Title */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tiêu đề section
        </label>
        <Input
          value={sectionTitle}
          onChange={(e) => setSectionTitle(e.target.value)}
          placeholder="Tính năng nổi bật"
        />
      </div>

      {/* Section Description */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Mô tả section
        </label>
        <textarea
          value={sectionDescription}
          onChange={(e) => setSectionDescription(e.target.value)}
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả"
        />
      </div>

      {/* Features List */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-gray-900">Danh sách tính năng</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={addFeature}
          >
            <Plus className="h-4 w-4 mr-1" />
            Thêm tính năng
          </Button>
        </div>
        <div className="space-y-4">
          {features.map((feature, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-700">Tính năng #{index + 1}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeFeature(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Icon (tên)
                  </label>
                  <Input
                    value={feature.icon}
                    onChange={(e) => updateFeature(index, 'icon', e.target.value)}
                    placeholder="FileText, HelpCircle, Users, Clock..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tiêu đề
                  </label>
                  <Input
                    value={feature.title}
                    onChange={(e) => updateFeature(index, 'title', e.target.value)}
                    placeholder="Nhập tiêu đề..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    value={feature.description}
                    onChange={(e) => updateFeature(index, 'description', e.target.value)}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Nhập mô tả..."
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

