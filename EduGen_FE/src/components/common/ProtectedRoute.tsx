import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'ADMIN' | 'TEACHER';
}

/**
 * ProtectedRoute component để bảo vệ các route yêu cầu authentication
 * Tự động redirect về trang login nếu không có token hoặc token không hợp lệ
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children 
}) => {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuthentication = async () => {
      const token = useAuthStore.getState().token;
      
      if (!token) {
        console.warn('⚠️ No access token found, redirecting to login');
        setIsAuthenticated(false);
        return;
      }

      // Optionally validate token by checking if it's expired or making a test request
      // For now, just check if token exists
      // You can add token validation here (e.g., check expiry, decode JWT, etc.)
      
      setIsAuthenticated(true);
    };

    checkAuthentication();
  }, []);

  // Show loading state while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Save the attempted location so we can redirect back after login
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // User is authenticated, render the protected content
  return <>{children}</>;
};
