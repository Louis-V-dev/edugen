import { useState } from 'react';
import { RefreshCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { useSettings } from '../../../hooks/useSettings';
import { HeroSettingsEditor } from '../../../components/feature/settings/HeroSettingsEditor';
import { FeaturesSettingsEditor } from '../../../components/feature/settings/FeaturesSettingsEditor';
import { StatsSettingsEditor } from '../../../components/feature/settings/StatsSettingsEditor';
import { TestimonialsSettingsEditor } from '../../../components/feature/settings/TestimonialsSettingsEditor';
import { CtaSettingsEditor } from '../../../components/feature/settings/CtaSettingsEditor';
import { HeaderSettingsEditor } from '../../../components/feature/settings/HeaderSettingsEditor';
import { FooterSettingsEditor } from '../../../components/feature/settings/FooterSettingsEditor';
import { notify } from '../../../components/common/Toast';

export const SettingsManagement = () => {
  const {
    isLoading,
    error,
    fetchSettings,
    fetchSettingBySectionKey,
    updateSettingBySectionKey,
    clearError,
  } = useSettings();

  const [activeSection, setActiveSection] = useState<string>('header');
  const [saving, setSaving] = useState(false);

  const handleSave = async (sectionKey: string, contentJson: string) => {
    setSaving(true);
    try {
      const setting = await fetchSettingBySectionKey(sectionKey);
      
      if (setting) {
        await updateSettingBySectionKey(sectionKey, {
          sectionKey,
          sectionName: setting.sectionName,
          contentJson,
        });
      } else {
        // Create new if doesn't exist
        const sectionNames: Record<string, string> = {
          hero: 'Hero Section',
          features: 'Features Section',
          stats: 'Stats Section',
          testimonials: 'Testimonials Section',
          cta: 'CTA Section',
          header: 'Header',
          footer: 'Footer',
        };
        
        const request = {
          sectionKey,
          sectionName: sectionNames[sectionKey] || sectionKey,
          contentJson,
        };
        
        await updateSettingBySectionKey(sectionKey, request);
      }
      
      notify.success('Cập nhật thành công!');
      // Don't reload - let the editor handle its own state
    } catch (err) {
      console.error('Error saving settings:', err);
      notify.error(err instanceof Error ? err.message : 'Có lỗi xảy ra khi lưu');
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    { key: 'header', name: 'Header', icon: '📋' },
    { key: 'hero', name: 'Hero Section', icon: '🏠' },
    { key: 'features', name: 'Tính năng', icon: '✨' },
    { key: 'stats', name: 'Thống kê', icon: '📊' },
    { key: 'testimonials', name: 'Phản hồi', icon: '💬' },
    { key: 'cta', name: 'CTA Section', icon: '🎯' },
    { key: 'footer', name: 'Footer', icon: '📄' },
  ];

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cài đặt trang web</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchSettings}
          disabled={isLoading}
        >
          <RefreshCcw className="h-4 w-4 mr-2" />
          Làm mới
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button variant="outline" size="sm" onClick={clearError} className="mt-2">
            Đóng
          </Button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          {sections.map((section) => (
            <button
              key={section.key}
              onClick={() => setActiveSection(section.key)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeSection === section.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{section.icon}</span>
              {section.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Editor */}
      {activeSection === 'header' ? (
        <HeaderSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : activeSection === 'footer' ? (
        <FooterSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : activeSection === 'hero' ? (
        <HeroSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : activeSection === 'features' ? (
        <FeaturesSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : activeSection === 'stats' ? (
        <StatsSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : activeSection === 'testimonials' ? (
        <TestimonialsSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : activeSection === 'cta' ? (
        <CtaSettingsEditor
          onSave={handleSave}
          saving={saving}
        />
      ) : null}
    </div>
  );
};

