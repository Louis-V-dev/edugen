import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Shield, Calendar, Edit } from 'lucide-react';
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
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span>Quay lại</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
        <p className="text-gray-600 mt-2">Xem và quản lý thông tin tài khoản của bạn</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Avatar Section */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-8">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold text-primary-600">
                {getInitials(account.username)}
              </span>
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold">{account.username}</h2>
              <p className="text-primary-100 mt-1">{account.email || 'Chưa cập nhật email'}</p>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Username */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <User className="h-5 w-5 text-primary-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500">Tên đăng nhập</p>
                <p className="text-base font-semibold text-gray-900 mt-1">{account.username}</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Mail className="h-5 w-5 text-primary-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-base font-semibold text-gray-900 mt-1">
                  {account.email || 'Chưa cập nhật'}
                </p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500">Vai trò</p>
                <span className="inline-block mt-1 px-3 py-1 text-sm font-semibold rounded-full bg-primary-100 text-primary-700">
                  {getRoleDisplayName(account.roleName)}
                </span>
              </div>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => navigate('/admin/profile/edit')}
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Edit className="h-4 w-4 mr-2" />
              <span>Chỉnh sửa hồ sơ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

