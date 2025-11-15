import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button';
import { Menu, X, BookOpen, User, LogOut, ChevronDown, Wallet } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import { useAuthStore } from '../../store/useAuthStore';
import { accountService } from '../../services/accountService';
import { useAuth } from '../../hooks/useAuth';
import type { HeaderContent } from '../../types';
import type { AccountResponse } from '../../types/account';

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<AccountResponse | null>(null);
  const [headerContent, setHeaderContent] = useState<HeaderContent | null>(null);
  const { logout, isLoading: isLoggingOut } = useAuth({ type: 'client' });
  const isAuthenticated = useAuthStore.getState().isAuthenticated;

  useEffect(() => {
    loadHeaderSettings();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserInfo();
    }
  }, [isAuthenticated]);

  const loadHeaderSettings = async () => {
    try {
      const data = await settingsService.getBySectionKey('header');
      if (data?.contentJson) {
        setHeaderContent(JSON.parse(data.contentJson));
      }
    } catch (err: any) {
      // 404 is expected when header settings don't exist yet - don't log it
      if (err?.response?.status !== 404) {
        console.error('Error loading header settings:', err);
      }
    }
  };

  const fetchUserInfo = async () => {
    try {
      const account = await accountService.getCurrentUser();
      setUserInfo(account);
      if (account) {
        useAuthStore.getState().setUser({
          id: account.id,
          username: account.username,
          email: account.email || undefined,
          role: account.roleName || 'STUDENT',
        });
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const getInitials = (username: string | undefined): string => {
    if (!username) return 'U';
    return username.charAt(0).toUpperCase();
  };

  const displayName = userInfo?.username || useAuthStore.getState().user?.username || 'User';
  const displayEmail = userInfo?.email || useAuthStore.getState().user?.email || '';

  const logoText = headerContent?.logoText || 'EduGen';
  const logoUrl = headerContent?.logoUrl;
  const allNavLinks = headerContent?.navLinks || [
    { text: 'Trang chủ', url: '/' },
    { text: 'Dashboard', url: '/dashboard' },
    { text: 'Lớp học của tôi', url: '/my-courses' },
    { text: 'Tất cả lớp học', url: '/courses' },
  ];
  
  // Không hiển thị menu links khi chưa đăng nhập, hiển thị tất cả khi đã đăng nhập
  const navLinks = isAuthenticated ? allNavLinks : [];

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
            {isAuthenticated ? (
              <div className="relative">
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900"
                >
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-700">{getInitials(displayName)}</span>
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </button>
                
                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setDropdownOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                      <div className="py-2">
                        <div className="px-4 py-3 border-b border-gray-200">
                          <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                          <p className="text-xs text-gray-500 truncate mt-1">{displayEmail || 'Chưa cập nhật email'}</p>
                        </div>
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <User className="h-4 w-4 mr-3" />
                          <span>Xem hồ sơ</span>
                        </Link>
                        {userInfo?.roleName !== 'STUDENT' && (
                          <Link
                            to="/wallet"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Wallet className="h-4 w-4 mr-3" />
                            <span>Quản lý ví</span>
                          </Link>
                        )}
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            handleLogout();
                          }}
                          disabled={isLoggingOut}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                          <LogOut className="h-4 w-4 mr-3" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">Đăng nhập</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Đăng ký</Button>
                </Link>
              </div>
            )}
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
              {isAuthenticated && (
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md"
                  >
                    <User className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-sm">{displayName}</span>
                  </Link>
                  {userInfo?.roleName !== 'STUDENT' && (
                    <Link
                      to="/wallet"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md"
                    >
                      <Wallet className="h-5 w-5 text-gray-500 mr-2" />
                      <span className="text-sm">Quản lý ví</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    disabled={isLoggingOut}
                    className="w-full text-left px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md flex items-center disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Đăng xuất
                  </button>
                </div>
              )}
              {!isAuthenticated && (
                <div className="border-t border-gray-200 pt-3 mt-3 space-y-2">
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-md"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
