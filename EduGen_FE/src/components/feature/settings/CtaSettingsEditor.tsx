import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';

interface CtaSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const CtaSettingsEditor: React.FC<CtaSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [isLoading, setIsLoading] = useState(true);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [primaryButtonText, setPrimaryButtonText] = useState('');
  const [primaryButtonUrl, setPrimaryButtonUrl] = useState('');
  const [secondaryButtonText, setSecondaryButtonText] = useState('');
  const [secondaryButtonUrl, setSecondaryButtonUrl] = useState('');

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('cta');
      if (data) {
        const content = JSON.parse(data.contentJson || '{}');
        setTitle(content.title || '');
        setDescription(content.description || '');
        setPrimaryButtonText(content.primaryButtonText || '');
        setPrimaryButtonUrl(content.primaryButtonUrl ?? '/register');
        setSecondaryButtonText(content.secondaryButtonText || '');
        setSecondaryButtonUrl(content.secondaryButtonUrl ?? '/contact');
      } else {
        // Set defaults
        setTitle('Sẵn sàng bắt đầu?');
        setDescription('Tham gia cùng hàng trăm giáo viên đang sử dụng EduGen để nâng cao chất lượng giảng dạy');
        setPrimaryButtonText('Đăng ký ngay');
        setPrimaryButtonUrl('/register');
        setSecondaryButtonText('Liên hệ tư vấn');
        setSecondaryButtonUrl('/contact');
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
      const content = {
        title,
        description,
        primaryButtonText,
        primaryButtonUrl: primaryButtonUrl ?? '/register',
        secondaryButtonText,
        secondaryButtonUrl: secondaryButtonUrl ?? '/contact',
      };
      await onSave('cta', JSON.stringify(content));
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
          Chỉnh sửa CTA Section
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật nội dung CTA section của trang chủ
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tiêu đề
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nhập tiêu đề..."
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
            placeholder="/contact"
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

