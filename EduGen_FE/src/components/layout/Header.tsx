import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { Menu, X, BookOpen, User, LogOut } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import type { HeaderContent } from '../../types';

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [headerContent, setHeaderContent] = useState<HeaderContent | null>(null);

  useEffect(() => {
    loadHeaderSettings();
  }, []);

  const loadHeaderSettings = async () => {
    try {
      const data = await settingsService.getBySectionKey('header');
      if (data?.contentJson) {
        setHeaderContent(JSON.parse(data.contentJson));
      }
    } catch (err) {
      console.error('Error loading header settings:', err);
    }
  };

  const handleLogout = () => {
    // TODO: Implement logout logic
    navigate('/login');
  };

  const logoText = headerContent?.logoText || 'EduGen';
  const logoUrl = headerContent?.logoUrl;
  const navLinks = headerContent?.navLinks || [
    { text: 'Trang chủ', url: '/' },
    { text: 'Giáo án', url: '/lesson-plans' },
    { text: 'Câu hỏi', url: '/questions' },
    { text: 'Tài liệu', url: '/resources' },
  ];

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            {logoUrl ? (
              <img src={logoUrl} alt={logoText} className="h-8 w-auto object-contain" />
            ) : (
              <BookOpen className="h-8 w-8 text-primary-600" />
            )}
            <span className="text-xl font-bold text-gray-900">{logoText}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link, index) => (
              <Link 
                key={index}
                to={link.url}
                className="text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                {link.text}
              </Link>
            ))}
          </nav>

          {/* Desktop User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-gray-500" />
              <span className="text-sm text-gray-700">Giáo viên</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Đăng xuất
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
              {navLinks.map((link, index) => (
                <Link
                  key={index}
                  to={link.url}
                  className="block px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.text}
                </Link>
              ))}
              <div className="border-t border-gray-200 pt-3 mt-3">
                <div className="flex items-center px-3 py-2">
                  <User className="h-5 w-5 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-700">Giáo viên</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md flex items-center"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
