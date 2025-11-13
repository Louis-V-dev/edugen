import { useEffect, useState, useCallback } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Plus, Trash2 } from 'lucide-react';
import { ImageUpload } from '../../common/ImageUpload';
import { useCloudinary } from '../../../hooks/useCloudinary';
import type { HeaderContent } from '../../../types';

interface HeaderSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const HeaderSettingsEditor: React.FC<HeaderSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const { upload, isUploading } = useCloudinary();
  const [isLoading, setIsLoading] = useState(true);
  
  const [logoText, setLogoText] = useState('');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null);
  const [navLinks, setNavLinks] = useState<Array<{ text: string; url: string }>>([]);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('header');
      if (data) {
        const content = JSON.parse(data.contentJson || '{}') as HeaderContent;
        setLogoText(content.logoText || '');
        setLogoUrl(content.logoUrl || '');
        setNavLinks(content.navLinks || []);
      } else {
        // Set defaults
        setLogoText('EduGen');
        setLogoUrl('');
        setNavLinks([
          { text: 'Trang chủ', url: '/' },
          { text: 'Dashboard', url: '/dashboard' },
          { text: 'Lớp học của tôi', url: '/my-courses' },
          { text: 'Tất cả lớp học', url: '/courses' },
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
      let finalLogoUrl = logoUrl;
      
      // Upload new logo if selected
      if (selectedLogoFile) {
        finalLogoUrl = await upload(selectedLogoFile, 'header');
      }
      
      const content: HeaderContent = {
        logoText,
        logoUrl: finalLogoUrl,
        navLinks,
      };
      await onSave('header', JSON.stringify(content));
    } catch (err) {
      console.error('Error saving:', err);
    }
  };

  const addNavLink = () => {
    setNavLinks([...navLinks, { text: '', url: '' }]);
  };

  const removeNavLink = (index: number) => {
    setNavLinks(navLinks.filter((_, i) => i !== index));
  };

  const updateNavLink = (index: number, field: 'text' | 'url', value: string) => {
    const updated = [...navLinks];
    updated[index] = { ...updated[index], [field]: value };
    setNavLinks(updated);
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
          Chỉnh sửa Header
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật logo và navigation links
        </p>
      </div>

      {/* Logo */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tên Logo
        </label>
        <Input
          value={logoText}
          onChange={(e) => setLogoText(e.target.value)}
          placeholder="Nhập tên logo..."
        />
      </div>

      {/* Logo Upload */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Logo (tùy chọn)
        </label>
        <ImageUpload
          value={selectedLogoFile || logoUrl || null}
          onChange={(file) => {
            setSelectedLogoFile(file);
            // If removing image, also clear logoUrl
            if (!file) {
              setLogoUrl('');
            }
          }}
          label="Upload logo"
        />
      </div>

      {/* Navigation Links */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-gray-900">Navigation Links</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={addNavLink}
          >
            <Plus className="h-4 w-4 mr-1" />
            Thêm
          </Button>
        </div>
        <div className="space-y-3">
          {navLinks.map((link, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={link.text}
                onChange={(e) => updateNavLink(index, 'text', e.target.value)}
                placeholder="Tên link"
                className="flex-1"
              />
              <Input
                value={link.url}
                onChange={(e) => updateNavLink(index, 'url', e.target.value)}
                placeholder="URL"
                className="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeNavLink(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving || isUploading}
        >
          {isUploading ? 'Đang tải ảnh...' : saving ? 'Đang lưu...' : 'Lưu'}
        </Button>
      </div>
    </div>
  );
};

