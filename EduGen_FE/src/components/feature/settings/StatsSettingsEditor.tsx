import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { notify } from '../../common/Toast';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Plus, Trash2 } from 'lucide-react';
import type { SettingsResponse, StatContent } from '../../../types';

interface StatsSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const StatsSettingsEditor: React.FC<StatsSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [stats, setStats] = useState<StatContent[]>([]);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('stats');
      if (data) {
        setSettings(data);
        const content = JSON.parse(data.contentJson || '[]');
        setStats(Array.isArray(content) ? content : []);
      } else {
        // Set defaults
        setStats([
          { number: '500+', label: 'Giáo viên sử dụng' },
          { number: '10,000+', label: 'Giáo án được tạo' },
          { number: '50,000+', label: 'Câu hỏi trong ngân hàng' },
          { number: '95%', label: 'Độ hài lòng' },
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
      await onSave('stats', JSON.stringify(stats));
    } catch (err) {
      console.error('Error saving:', err);
    }
  };

  const addStat = () => {
    setStats([...stats, { number: '', label: '' }]);
  };

  const removeStat = (index: number) => {
    setStats(stats.filter((_, i) => i !== index));
  };

  const updateStat = (index: number, field: keyof StatContent, value: string) => {
    const updated = [...stats];
    updated[index] = { ...updated[index], [field]: value };
    setStats(updated);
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
          Chỉnh sửa Thống kê
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật danh sách thống kê hiển thị trên trang chủ
        </p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-gray-900">Danh sách thống kê</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={addStat}
          >
            <Plus className="h-4 w-4 mr-1" />
            Thêm thống kê
          </Button>
        </div>
        <div className="space-y-4">
          {stats.map((stat, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-700">Thống kê #{index + 1}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeStat(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số liệu
                  </label>
                  <Input
                    value={stat.number}
                    onChange={(e) => updateStat(index, 'number', e.target.value)}
                    placeholder="500+, 10,000+..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nhãn
                  </label>
                  <Input
                    value={stat.label}
                    onChange={(e) => updateStat(index, 'label', e.target.value)}
                    placeholder="Giáo viên sử dụng..."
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

