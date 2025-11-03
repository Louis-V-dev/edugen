import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  HelpCircle, 
  Users, 
  Settings, 
  BarChart3,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Layers,
  Tag,
  GraduationCap,
  UserCheck,
  UserCog, Grid2x2Icon
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Kiểm tra authentication khi component mount và khi location thay đổi
  useEffect(() => {
    const checkAuthentication = () => {
      const token = window.localStorage.getItem('access_token');
      
      if (!token) {
        console.warn('⚠️ No access token found in AdminLayout, redirecting to login');
        // Lưu lại đường dẫn hiện tại để redirect về sau khi login
        navigate('/admin/login', { 
          state: { from: location.pathname },
          replace: true 
        });
        return;
      }

      // Kiểm tra token có hợp lệ không (basic check - chỉ kiểm tra format JWT)
      try {
        const tokenParts = token.split('.');
        if (tokenParts.length !== 3) {
          console.warn('⚠️ Invalid token format, redirecting to login');
          window.localStorage.removeItem('access_token');
          window.localStorage.removeItem('refresh_token');
          navigate('/admin/login', { 
            state: { from: location.pathname },
            replace: true 
          });
          return;
        }

        // Token tồn tại và có format hợp lệ, cho phép render
        setIsCheckingAuth(false);
      } catch (error) {
        console.error('Error validating token:', error);
        window.localStorage.removeItem('access_token');
        window.localStorage.removeItem('refresh_token');
        navigate('/admin/login', { 
          state: { from: location.pathname },
          replace: true 
        });
      }
    };

    checkAuthentication();
    
    // Lắng nghe sự kiện storage để detect khi token bị xóa ở tab khác
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'access_token' && !e.newValue) {
        console.warn('⚠️ Token removed in another tab, redirecting to login');
        navigate('/admin/login', { 
          state: { from: location.pathname },
          replace: true 
        });
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [navigate, location.pathname]);

  // Hiển thị loading khi đang kiểm tra authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  const navigation = [
    {
      name: 'Tổng quan',
      href: '/admin',
      icon: LayoutDashboard,
      current: location.pathname === '/admin'
    },
    {
      name: 'Quản lý khối lớp',
      href: '/admin/grades',
      icon: GraduationCap,
      current: location.pathname.startsWith('/admin/grades')
    },
    {
      name: 'Quản lý giáo án',
      href: '/admin/lesson-plans',
      icon: BookOpen,
      current: location.pathname.startsWith('/admin/lesson-plans')
    },
    {
      name: 'Quản lý bài học',
      href: '/admin/lessons',
      icon: BookOpen,
      current: location.pathname.startsWith('/admin/lessons')
    },
    {
      name: 'Ngân hàng câu hỏi',
      href: '/admin/questions',
      icon: HelpCircle,
      current: location.pathname.startsWith('/admin/questions')
    },
    {
      name: 'Quản lý mức độ',
      href: '/admin/levels',
      icon: Layers,
      current: location.pathname.startsWith('/admin/levels')
    },
    {
      name: 'Quản lý loại câu hỏi',
      href: '/admin/question-types',
      icon: Tag,
      current: location.pathname.startsWith('/admin/question-types')
    },
    {
      name: 'Quản lý tài khoản giáo viên',
      href: '/admin/accounts/teachers',
      icon: UserCheck,
      current: location.pathname.startsWith('/admin/accounts/teachers')
    },
    {
      name: 'Quản lý tài khoản học sinh',
      href: '/admin/accounts/students',
      icon: UserCog,
      current: location.pathname.startsWith('/admin/accounts/students')
    },
    {
      name: 'Quản lý ma trận',
      href: '/admin/matrices',
      icon: Grid2x2Icon,
      current: location.pathname.startsWith('/admin/matrices')
    },
    {
      name: 'Báo cáo thống kê',
      href: '/admin/reports',
      icon: BarChart3,
      current: location.pathname.startsWith('/admin/reports')
    },
    {
      name: 'Cài đặt',
      href: '/admin/settings',
      icon: Settings,
      current: location.pathname.startsWith('/admin/settings')
    }
  ];

  const handleLogout = () => {
    // Clear stored data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Redirect to login page
    window.location.href = '/admin/login';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">EduGen Admin</span>
            </div>
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-gray-500" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto">
            <nav className="px-4 py-4">
              <ul className="space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.name}>
                      <Link
                        to={item.href}
                        className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                          item.current
                            ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-600'
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <Icon className="h-5 w-5 mr-3 flex-shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* User section */}
          <div className="flex-shrink-0 p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-primary-700">A</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">Admin User</div>
                <div className="text-xs text-gray-500 truncate">admin@edugen.vn</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <LogOut className="h-4 w-4 mr-3 flex-shrink-0" />
              <span className="truncate">Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main content wrapper */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top bar */}
        <div className="flex-shrink-0 bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6 text-gray-500" />
            </button>
            
            <div className="flex items-center space-x-4 ml-auto">
              <div className="hidden sm:block">
                <div className="text-sm text-gray-500">
                  Chào mừng trở lại, <span className="font-medium text-gray-900">Admin</span>
                </div>
              </div>
              <div className="relative">
                <button className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-700">A</span>
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content - Scrollable area */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};