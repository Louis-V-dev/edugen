import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { ArrowLeft, Mail, Save, X } from 'lucide-react';
import { accountService } from '../../../services/accountService';
import { notify } from '../../../components/common/Toast';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import type { AccountResponse } from '../../../types/account';

interface EditProfileFormData {
  email: string;
}

export const EditProfile: React.FC = () => {
  const navigate = useNavigate();
  const [account, setAccount] = useState<AccountResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EditProfileFormData>({
    defaultValues: {
      email: '',
    },
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const data = await accountService.getCurrentUser();
        setAccount(data);
        reset({ email: data.email || '' });
      } catch (error: any) {
        notify.error(error.message || 'Không thể tải thông tin tài khoản');
        navigate('/admin/profile');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, reset]);

  const onSubmit = async (data: EditProfileFormData) => {
    try {
      setIsSaving(true);
      await accountService.updateCurrentUserEmail(data.email);
      notify.success('Cập nhật email thành công');
      navigate('/admin/profile');
    } catch (error: any) {
      notify.error(error.message || 'Không thể cập nhật email');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!account) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/profile')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            <span>Quay lại</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Chỉnh sửa hồ sơ</h1>
          <p className="text-gray-600 mt-2">Cập nhật thông tin email của bạn</p>
        </div>

        {/* Edit Form Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Username (Read-only) */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên đăng nhập
                </label>
                <div className="flex items-center">
                  <span className="text-lg font-semibold text-gray-900">{account.username}</span>
                  <span className="ml-2 text-sm text-gray-500">(Không thể thay đổi)</span>
                </div>
              </div>

              {/* Email (Editable) */}
              <div>
                <Controller
                  name="email"
                  control={control}
                  rules={{
                    required: 'Email không được để trống',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Email không hợp lệ',
                    },
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Email"
                      type="email"
                      placeholder="Nhập email của bạn"
                      disabled={isSaving}
                      error={errors.email?.message}
                      leftIcon={<Mail className="h-5 w-5 text-gray-400" />}
                    />
                  )}
                />
              </div>

              {/* Role (Read-only) */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vai trò
                </label>
                <span className="inline-block px-4 py-2 text-sm font-semibold rounded-full bg-primary-100 text-primary-700">
                  {account.roleName === 'STUDENT' ? 'Học sinh' : 
                   account.roleName === 'TEACHER' ? 'Giáo viên' : 
                   account.roleName === 'ADMIN' ? 'Quản trị viên' : account.roleName}
                </span>
                <span className="ml-2 text-sm text-gray-500">(Không thể thay đổi)</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/profile')}
                  disabled={isSaving}
                >
                  <X className="h-4 w-4 mr-2" />
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={isSaving}
                  disabled={isSaving}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

