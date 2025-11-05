import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import type { SettingsResponse, HomeSettings } from '../../../types';
import { notify } from '../../common/Toast';

interface HomeSettingsEditorProps {
  sectionKey: string;
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const HomeSettingsEditor: React.FC<HomeSettingsEditorProps> = ({
  sectionKey,
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [contentJson, setContentJson] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey(sectionKey);
      if (data) {
        setSettings(data);
        setContentJson(data.contentJson || '');
      } else {
        // Set default content based on section key
        setContentJson(getDefaultContent(sectionKey));
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [sectionKey, fetchSettingBySectionKey]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const getDefaultContent = (key: string): string => {
    const defaults: Record<string, string> = {
      hero: JSON.stringify({
        title: 'Nền tảng hỗ trợ',
        subtitle: 'giáo viên Văn học',
        description: 'Tạo giáo án thông minh, quản lý câu hỏi luyện tập và nâng cao chất lượng giảng dạy với công nghệ AI tiên tiến.',
        primaryButtonText: 'Bắt đầu miễn phí',
        secondaryButtonText: 'Xem demo',
      }, null, 2),
      features: JSON.stringify([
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
      ], null, 2),
      stats: JSON.stringify([
        { number: '500+', label: 'Giáo viên sử dụng' },
        { number: '10,000+', label: 'Giáo án được tạo' },
        { number: '50,000+', label: 'Câu hỏi trong ngân hàng' },
        { number: '95%', label: 'Độ hài lòng' },
      ], null, 2),
      testimonials: JSON.stringify([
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
      ], null, 2),
      cta: JSON.stringify({
        title: 'Sẵn sàng bắt đầu?',
        description: 'Tham gia cùng hàng trăm giáo viên đang sử dụng EduGen để nâng cao chất lượng giảng dạy',
        primaryButtonText: 'Đăng ký ngay',
        secondaryButtonText: 'Liên hệ tư vấn',
      }, null, 2),
    };
    return defaults[key] || '{}';
  };

  const handleSave = async () => {
    try {
      await onSave(sectionKey, contentJson);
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
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Chỉnh sửa nội dung {sectionKey}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Chỉnh sửa nội dung JSON dưới đây. Hãy cẩn thận với cấu trúc JSON để tránh lỗi.
        </p>
      </div>

      <div className="mb-4">
        <textarea
          value={contentJson}
          onChange={(e) => setContentJson(e.target.value)}
          className="w-full h-96 font-mono text-sm border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nhập hoặc chỉnh sửa nội dung JSON..."
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            try {
              const parsed = JSON.parse(contentJson);
              setContentJson(JSON.stringify(parsed, null, 2));
              notify.success('Đã format JSON thành công!');
            } catch (err) {
              notify.error('JSON không hợp lệ!');
            }
          }}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          Format JSON
        </button>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </div>
  );
};

