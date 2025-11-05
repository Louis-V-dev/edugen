import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import type { HeroContent } from '../../../types';

interface HeroSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const HeroSettingsEditor: React.FC<HeroSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [isLoading, setIsLoading] = useState(true);
  
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [primaryButtonText, setPrimaryButtonText] = useState('');
  const [primaryButtonUrl, setPrimaryButtonUrl] = useState('');
  const [secondaryButtonText, setSecondaryButtonText] = useState('');
  const [secondaryButtonUrl, setSecondaryButtonUrl] = useState('');

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('hero');
      if (data) {
        const content = JSON.parse(data.contentJson || '{}') as HeroContent;
        setTitle(content.title || '');
        setSubtitle(content.subtitle || '');
        setDescription(content.description || '');
        setPrimaryButtonText(content.primaryButtonText || '');
        setPrimaryButtonUrl(content.primaryButtonUrl ?? '/register');
        setSecondaryButtonText(content.secondaryButtonText || '');
        setSecondaryButtonUrl(content.secondaryButtonUrl ?? '/demo');
      } else {
        // Set defaults
        setTitle('Nền tảng hỗ trợ');
        setSubtitle('giáo viên Văn học');
        setDescription('Tạo giáo án thông minh, quản lý câu hỏi luyện tập và nâng cao chất lượng giảng dạy với công nghệ AI tiên tiến.');
        setPrimaryButtonText('Bắt đầu miễn phí');
        setPrimaryButtonUrl('/register');
        setSecondaryButtonText('Xem demo');
        setSecondaryButtonUrl('/demo');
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
      const content: HeroContent = {
        title,
        subtitle,
        description,
        primaryButtonText,
        primaryButtonUrl: primaryButtonUrl ?? '/register',
        secondaryButtonText,
        secondaryButtonUrl: secondaryButtonUrl ?? '/demo',
      };
      await onSave('hero', JSON.stringify(content));
    } catch (err) {
      console.error('Error saving:', err);
    }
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
          Chỉnh sửa Hero Section
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật nội dung hero section của trang chủ
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tiêu đề chính
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nhập tiêu đề chính..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tiêu đề phụ
          </label>
          <Input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Nhập tiêu đề phụ..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mô tả
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Nhập mô tả..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text nút chính
          </label>
          <Input
            value={primaryButtonText}
            onChange={(e) => setPrimaryButtonText(e.target.value)}
            placeholder="Nhập text nút chính..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL nút chính
          </label>
          <Input
            value={primaryButtonUrl}
            onChange={(e) => setPrimaryButtonUrl(e.target.value)}
            placeholder="/register"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text nút phụ
          </label>
          <Input
            value={secondaryButtonText}
            onChange={(e) => setSecondaryButtonText(e.target.value)}
            placeholder="Nhập text nút phụ..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL nút phụ
          </label>
          <Input
            value={secondaryButtonUrl}
            onChange={(e) => setSecondaryButtonUrl(e.target.value)}
            placeholder="/demo"
          />
        </div>
      </div>

      <div className="flex justify-end mt-6">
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

