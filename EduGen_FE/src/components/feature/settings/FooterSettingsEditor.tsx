import { useEffect, useState } from 'react';
import { useSettings } from '../../../hooks/useSettings';
import { notify } from '../../common/Toast';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Plus, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import type { SettingsResponse, FooterContent } from '../../../types';

interface FooterSettingsEditorProps {
  onSave: (sectionKey: string, contentJson: string) => Promise<void>;
  saving: boolean;
}

export const FooterSettingsEditor: React.FC<FooterSettingsEditorProps> = ({
  onSave,
  saving,
}) => {
  const { fetchSettingBySectionKey } = useSettings();
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [quickLinks, setQuickLinks] = useState<Array<{ text: string; url: string }>>([]);
  const [socials, setSocials] = useState<Array<{ icon: string; url: string }>>([]);

  useEffect(() => {
    loadSettings();
  }, [fetchSettingBySectionKey]);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const data = await fetchSettingBySectionKey('footer');
      if (data) {
        setSettings(data);
        const content = JSON.parse(data.contentJson || '{}') as FooterContent;
        setDescription(content.description || '');
        setEmail(content.contact?.email || '');
        setPhone(content.contact?.phone || '');
        setAddress(content.contact?.address || '');
        setQuickLinks(content.quickLinks || []);
        setSocials(content.socials || []);
      } else {
        // Set defaults
        setDescription('Nền tảng hỗ trợ giáo viên tạo giáo án và câu hỏi luyện tập cho môn Văn học. Giúp giáo viên tiết kiệm thời gian và nâng cao chất lượng giảng dạy.');
        setEmail('support@edugen.vn');
        setPhone('+84 123 456 789');
        setAddress('Hà Nội, Việt Nam');
        setQuickLinks([
          { text: 'Giáo án', url: '/lesson-plans' },
          { text: 'Câu hỏi', url: '/questions' },
          { text: 'Tài liệu', url: '/resources' },
          { text: 'Trợ giúp', url: '/help' },
        ]);
        setSocials([
          { icon: 'Facebook', url: 'https://facebook.com' },
          { icon: 'Twitter', url: 'https://twitter.com' },
        ]);
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const content: FooterContent = {
        description,
        contact: { email, phone, address },
        quickLinks,
        socials,
      };
      await onSave('footer', JSON.stringify(content));
    } catch (err) {
      console.error('Error saving:', err);
    }
  };

  const addQuickLink = () => {
    setQuickLinks([...quickLinks, { text: '', url: '' }]);
  };

  const removeQuickLink = (index: number) => {
    setQuickLinks(quickLinks.filter((_, i) => i !== index));
  };

  const updateQuickLink = (index: number, field: 'text' | 'url', value: string) => {
    const updated = [...quickLinks];
    updated[index] = { ...updated[index], [field]: value };
    setQuickLinks(updated);
  };

  const addSocial = () => {
    setSocials([...socials, { icon: '', url: '' }]);
  };

  const removeSocial = (index: number) => {
    setSocials(socials.filter((_, i) => i !== index));
  };

  const updateSocial = (index: number, field: 'icon' | 'url', value: string) => {
    const updated = [...socials];
    updated[index] = { ...updated[index], [field]: value };
    setSocials(updated);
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
          Chỉnh sửa Footer
        </h3>
        <p className="text-sm text-gray-600">
          Cập nhật thông tin liên hệ, liên kết nhanh và mạng xã hội
        </p>
      </div>

      {/* Description */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Mô tả
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nhập mô tả..."
        />
      </div>

      {/* Contact */}
      <div className="mb-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Thông tin liên hệ</h4>
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Mail className="h-5 w-5 text-gray-400" />
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="flex-1"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Phone className="h-5 w-5 text-gray-400" />
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại"
              className="flex-1"
            />
          </div>
          <div className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-gray-400" />
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Địa chỉ"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-gray-900">Liên kết nhanh</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={addQuickLink}
          >
            <Plus className="h-4 w-4 mr-1" />
            Thêm
          </Button>
        </div>
        <div className="space-y-3">
          {quickLinks.map((link, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={link.text}
                onChange={(e) => updateQuickLink(index, 'text', e.target.value)}
                placeholder="Tên link"
                className="flex-1"
              />
              <Input
                value={link.url}
                onChange={(e) => updateQuickLink(index, 'url', e.target.value)}
                placeholder="URL"
                className="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeQuickLink(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Socials */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold text-gray-900">Mạng xã hội</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={addSocial}
          >
            <Plus className="h-4 w-4 mr-1" />
            Thêm
          </Button>
        </div>
        <div className="space-y-3">
          {socials.map((social, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={social.icon}
                onChange={(e) => updateSocial(index, 'icon', e.target.value)}
                placeholder="Tên icon (VD: Facebook, Twitter)"
                className="flex-1"
              />
              <Input
                value={social.url}
                onChange={(e) => updateSocial(index, 'url', e.target.value)}
                placeholder="URL"
                className="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeSocial(index)}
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
          disabled={saving}
        >
          {saving ? 'Đang lưu...' : 'Lưu'}
        </Button>
      </div>
    </div>
  );
};

