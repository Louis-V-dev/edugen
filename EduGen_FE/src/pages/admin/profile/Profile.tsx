import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Shield, Edit } from 'lucide-react';
import { accountService } from '../../../services/accountService';
import { notify } from '../../../components/common/Toast';
import type { AccountResponse } from '../../../types/account';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [account, setAccount] = useState<AccountResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const data = await accountService.getCurrentUser();
        setAccount(data);
      } catch (error: any) {
        notify.error(error.message || 'Không thể tải thông tin tài khoản');
        navigate('/admin');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const getRoleDisplayName = (roleName: string | null | undefined): string => {
    switch (roleName) {
      case 'ADMIN':
        return 'Quản trị viên';
      case 'TEACHER':
        return 'Giáo viên';
      case 'STUDENT':
        return 'Học sinh';
      default:
        return roleName || 'Không xác định';
    }
  };

  const getInitials = (username: string): string => {
    return username ? username.charAt(0).toUpperCase() : 'U';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!account) {
    return null;
  }

  return (
    <div className="h-full bg-gray-50">
      <div className="h-full flex flex-col max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Header */}
        <div className="mb-4 flex-shrink-0">
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="text-sm">Quay lại</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
          <p className="text-sm text-gray-600 mt-1">Xem và quản lý thông tin tài khoản của bạn</p>
        </div>

        {/* Profile Card */}
        <div className="flex-1 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex flex-col min-h-0">
          {/* Avatar Section */}
          <div className="bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 px-6 py-6 flex-shrink-0">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                <span className="text-2xl font-bold text-primary-600">
                  {getInitials(account.username)}
                </span>
              </div>
              <div className="text-white">
                <h2 className="text-xl font-bold">{account.username}</h2>
                <p className="text-primary-100 mt-1 text-sm">{account.email || 'Chưa cập nhật email'}</p>
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Username */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <User className="h-5 w-5 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-500 mb-0.5">Tên đăng nhập</p>
                  <p className="text-base font-semibold text-gray-900">{account.username}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Mail className="h-5 w-5 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-500 mb-0.5">Email</p>
                  <p className="text-base font-semibold text-gray-900 break-words">
                    {account.email || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              {/* Role */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors md:col-span-2">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-500 mb-1">Vai trò</p>
                  <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-700">
                    {getRoleDisplayName(account.roleName)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => navigate('/admin/profile/edit')}
                className="inline-flex items-center px-5 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-md hover:shadow-lg text-sm"
              >
                <Edit className="h-4 w-4 mr-2" />
                <span>Chỉnh sửa hồ sơ</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

