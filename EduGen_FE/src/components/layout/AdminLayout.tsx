import React, { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  Settings,
  BarChart3,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Layers,
  GraduationCap,
  UserCheck,
  UserCog,
  Grid2x2Icon,
  Wallet,
  ClipboardList,
  User as UserIcon,
  FolderTree,
  Users,
  FileText,
  CheckSquare,
} from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { accountService } from "../../services/accountService";
import type { AccountResponse } from "../../types/account";

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [userInfo, setUserInfo] = useState<AccountResponse | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Kiểm tra authentication khi component mount và khi location thay đổi
  useEffect(() => {
    const checkAuthentication = () => {
      const token = useAuthStore.getState().token;
      const user = useAuthStore.getState().user;

      // Kiểm tra role ngay từ đầu nếu đã có trong store
      if (user?.role === "STUDENT") {
        console.warn("⚠️ Student không được phép truy cập trang admin, redirecting...");
        useAuthStore.getState().clearAuth();
        navigate("/", { replace: true });
        return;
      }

      if (!token) {
        console.warn("⚠️ No access token found in AdminLayout, redirecting to login");
        // Lưu lại đường dẫn hiện tại để redirect về sau khi login
        navigate("/admin/login", {
          state: { from: location.pathname },
          replace: true,
        });
        return;
      }

      // Kiểm tra token có hợp lệ không (basic check - chỉ kiểm tra format JWT)
      try {
        const tokenParts = token.split(".");
        if (tokenParts.length !== 3) {
          console.warn("⚠️ Invalid token format, redirecting to login");
          useAuthStore.getState().clearAuth();
          navigate("/admin/login", {
            state: { from: location.pathname },
            replace: true,
          });
          return;
        }

        // Token tồn tại và có format hợp lệ, cho phép render
        setIsCheckingAuth(false);
      } catch (error) {
        console.error("Error validating token:", error);
        useAuthStore.getState().clearAuth();
        navigate("/admin/login", {
          state: { from: location.pathname },
          replace: true,
        });
      }
    };

    checkAuthentication();

    // Lắng nghe sự kiện storage để detect khi token bị xóa ở tab khác (Zustand persist uses 'auth-storage' key)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth-storage" && !e.newValue) {
        console.warn("⚠️ Token removed in another tab, redirecting to login");
        useAuthStore.getState().clearAuth();
        navigate("/admin/login", {
          state: { from: location.pathname },
          replace: true,
        });
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [navigate, location.pathname]);

  // Fetch user info
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const account = await accountService.getCurrentUser();
        setUserInfo(account);
        // Update store with full user info
        if (account) {
          const userRole = account.roleName || "STUDENT";
          useAuthStore.getState().setUser({
            id: account.id,
            username: account.username,
            email: account.email || undefined,
            role: userRole,
          });

          // Chặn học sinh truy cập trang admin
          if (userRole === "STUDENT") {
            console.warn("⚠️ Student không được phép truy cập trang admin, redirecting...");
            useAuthStore.getState().clearAuth();
            navigate("/", { replace: true });
            return;
          }
        }
      } catch (error) {
        console.error("Failed to fetch user info:", error);
      }
    };

    if (!isCheckingAuth) {
      fetchUserInfo();
    }
  }, [isCheckingAuth, navigate]);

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

  const displayName = userInfo?.username || useAuthStore.getState().user?.username || "User";
  const displayEmail = userInfo?.email || useAuthStore.getState().user?.email || "";
  const displayRole = userInfo?.roleName || useAuthStore.getState().user?.role || "";
  const userRole = userInfo?.roleName || useAuthStore.getState().user?.role || "";
  const isAdmin = userRole === "ADMIN";
  const isTeacher = userRole === "TEACHER";

  // Định nghĩa tất cả menu items - sắp xếp theo thứ tự trong "Thao tác nhanh"
  const allMenuItems = [
    {
      name: "Tổng quan",
      href: "/admin",
      icon: LayoutDashboard,
      current: location.pathname === "/admin",
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên đều thấy
    },
    {
      name: "Quản lý khối lớp",
      href: "/admin/grades",
      icon: GraduationCap,
      current: location.pathname.startsWith("/admin/grades"),
      roles: ["ADMIN"], // Chỉ admin
    },
    {
      name: "Quản lý chủ đề",
      href: "/admin/topics",
      icon: FolderTree,
      current: location.pathname.startsWith("/admin/topics"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Quản lý lớp học",
      href: "/admin/classrooms",
      icon: Users,
      current: location.pathname.startsWith("/admin/classrooms"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Quản lý khung chương trình",
      href: "/admin/curriculum",
      icon: BookOpen,
      current: location.pathname.startsWith("/admin/curriculum"),
      roles: ["ADMIN"], // Chỉ admin
    },
    {
      name: "Quản lý mức độ",
      href: "/admin/levels",
      icon: Layers,
      current: location.pathname.startsWith("/admin/levels"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Quản lý ma trận",
      href: "/admin/matrices",
      icon: Grid2x2Icon,
      current: location.pathname.startsWith("/admin/matrices"),
      roles: ["ADMIN"], // Chỉ admin
    },
    {
      name: "Quản lý đề thi",
      href: "/admin/exams",
      icon: ClipboardList,
      current: location.pathname.startsWith("/admin/exams"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Chấm điểm",
      href: "/admin/grading",
      icon: CheckSquare,
      current: location.pathname.startsWith("/admin/grading"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Quản lý giáo án",
      href: "/admin/lesson-plans",
      icon: BookOpen,
      current: location.pathname.startsWith("/admin/lesson-plans"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Ngân hàng câu hỏi",
      href: "/admin/questions",
      icon: HelpCircle,
      current: location.pathname.startsWith("/admin/questions"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Quản lý tài khoản giáo viên",
      href: "/admin/accounts/teachers",
      icon: UserCheck,
      current: location.pathname.startsWith("/admin/accounts/teachers"),
      roles: ["ADMIN"], // Chỉ admin
    },
    {
      name: "Quản lý tài khoản học sinh",
      href: "/admin/accounts/students",
      icon: UserCog,
      current: location.pathname.startsWith("/admin/accounts/students"),
      roles: ["ADMIN"], // Chỉ admin
    },
    {
      name: "Quản lý ví",
      href: "/admin/wallet",
      icon: Wallet,
      current: location.pathname.startsWith("/admin/wallet"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Quản lý bài đọc",
      href: "/admin/passages",
      icon: FileText,
      current: location.pathname.startsWith("/admin/passages"),
      roles: ["ADMIN", "TEACHER"], // Cả admin và giáo viên
    },
    {
      name: "Báo cáo thống kê",
      href: "/admin/reports",
      icon: BarChart3,
      current: location.pathname.startsWith("/admin/reports"),
      roles: ["ADMIN"], // Chỉ admin
    },
    {
      name: "Cài đặt",
      href: "/admin/settings",
      icon: Settings,
      current: location.pathname.startsWith("/admin/settings"),
      roles: ["ADMIN"], // Chỉ admin
    },
  ];

  // Filter menu items dựa trên role của user
  const navigation = allMenuItems.filter(item => 
    item.roles.includes(userRole)
  );

  const handleLogout = () => {
    // Clear auth from store
    useAuthStore.getState().clearAuth();

    // Redirect to login page
    window.location.href = "/admin/login";
  };

  const getInitials = (username: string | undefined): string => {
    if (!username) return "U";
    return username.charAt(0).toUpperCase();
  };

  const getRoleDisplayName = (roleName: string | null | undefined): string => {
    switch (roleName) {
      case "ADMIN":
        return "Admin";
      case "TEACHER":
        return "Giáo viên";
      case "STUDENT":
        return "Học sinh";
      default:
        return roleName || "User";
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">EduGen Admin</span>
            </div>
            <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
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
                            ? "bg-primary-100 text-primary-700 border-r-2 border-primary-600"
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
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
                <span className="text-sm font-medium text-primary-700">{getInitials(displayName)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{displayName}</div>
                <div className="text-xs text-gray-500 truncate">{displayEmail || "Chưa cập nhật email"}</div>
              </div>
            </div>
            <Link
              to="/admin/profile"
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 mb-2"
              onClick={() => setSidebarOpen(false)}
            >
              <UserIcon className="h-4 w-4 mr-3 flex-shrink-0" />
              <span className="truncate">Xem hồ sơ</span>
            </Link>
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
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-6 w-6 text-gray-500" />
            </button>

            <div className="flex items-center space-x-4 ml-auto">
              <div className="hidden sm:block">
                <div className="text-sm text-gray-500">
                  Chào mừng trở lại,{" "}
                  <span className="font-medium text-gray-900">{getRoleDisplayName(displayRole)}</span>
                </div>
              </div>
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
                    <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                      <div className="py-2">
                        <div className="px-4 py-3 border-b border-gray-200">
                          <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                          <p className="text-xs text-gray-500 truncate mt-1">{displayEmail || "Chưa cập nhật email"}</p>
                        </div>
                        <Link
                          to="/admin/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <UserIcon className="h-4 w-4 mr-3" />
                          <span>Xem hồ sơ</span>
                        </Link>
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <LogOut className="h-4 w-4 mr-3" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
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
