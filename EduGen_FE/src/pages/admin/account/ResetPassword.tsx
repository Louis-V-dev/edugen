import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, ArrowLeft, Shield, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Card } from '../../../components/common/Card';
import { authService } from '../../../services/authService';
import { notify } from '../../../components/common/Toast';
import type { ResetPasswordWithOtpRequest } from '../../../types/admin/auth';

const AdminResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const email = searchParams.get('email');
  const token = searchParams.get('token'); // Support old flow with token

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetPasswordWithOtpRequest & { confirmPassword: string }>({
    defaultValues: {
      email: email || '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPassword = watch('newPassword');

  React.useEffect(() => {
    // If no email and no token, redirect to forgot password
    if (!email && !token) {
      notify.error('Email không hợp lệ. Vui lòng kiểm tra lại.');
      navigate('/admin/forgot-password');
    }
    // If has token but no email (old flow), redirect to forgot password
    if (token && !email) {
      notify.error('Vui lòng sử dụng flow OTP mới.');
      navigate('/admin/forgot-password');
    }
  }, [email, token, navigate]);

  const onSubmit = async (data: ResetPasswordWithOtpRequest & { confirmPassword: string }) => {
    if (data.newPassword !== data.confirmPassword) {
      notify.error('Mật khẩu xác nhận không khớp');
      return;
    }

    if (!email) {
      notify.error('Email không hợp lệ');
      return;
    }

    try {
      setIsLoading(true);
      const response = await authService.resetPasswordWithOtp({
        email: email,
        newPassword: data.newPassword,
      });
      if (response.data?.success) {
        notify.success(response.data.message || 'Đặt lại mật khẩu thành công');
        navigate('/admin/login');
      }
    } catch (error: any) {
      notify.error(error.response?.data?.message || error.message || 'Không thể đặt lại mật khẩu');
    } finally {
      setIsLoading(false);
    }
  };

  if (!email && !token) {
    return null;
  }
  
  // If old token flow, show message
  if (token && !email) {
    return (
      <div className="min-h-screen animated-gradient flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Card className="p-8 shadow-xl border-0">
          <p className="text-center text-red-600 mb-4">
            Flow này đã được thay đổi. Vui lòng sử dụng OTP để đặt lại mật khẩu.
          </p>
          <Link
            to="/admin/forgot-password"
            className="block text-center text-primary-600 hover:text-primary-700"
          >
            Quay lại quên mật khẩu
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 auth-page">
      <div className="max-w-md w-full space-y-8">
        {/* Logo/Brand Section */}
        <div className="text-center">
          <Link to="/admin/login" className="inline-flex items-center justify-center mb-8 group">
            <div className="flex items-center space-x-3 group-hover:scale-105 transition-transform duration-200">
              <div className="p-2 bg-primary-600 rounded-xl shadow-lg">
                <Shield className="h-10 w-10 text-white" />
              </div>
              <div>
                <span className="text-4xl font-bold text-primary-600">EduGen</span>
                <div className="mt-1">
                  <span className="text-sm bg-primary-100 px-3 py-1 rounded-full text-primary-700">ADMIN PANEL</span>
                </div>
              </div>
            </div>
          </Link>
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Đặt lại mật khẩu</h2>
          <p className="text-base text-gray-600">
            Nhập mật khẩu mới cho tài khoản <span className="font-semibold">{email}</span>
          </p>
        </div>

        {/* Reset Password Form Card */}
        <Card className="p-8 shadow-xl border-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* New Password */}
            <Controller
              name="newPassword"
              control={control}
              rules={{
                required: 'Vui lòng nhập mật khẩu mới',
                minLength: {
                  value: 6,
                  message: 'Mật khẩu phải có ít nhất 6 ký tự',
                },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                  message: 'Mật khẩu phải chứa ít nhất một chữ hoa, một chữ thường và một số',
                },
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  type={showPassword ? 'text' : 'password'}
                  label="Mật khẩu mới"
                  placeholder="Nhập mật khẩu mới"
                  disabled={isLoading}
                  error={errors.newPassword?.message}
                  leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  }
                />
              )}
            />

            {/* Confirm Password */}
            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: 'Vui lòng xác nhận mật khẩu',
                validate: (value) =>
                  value === newPassword || 'Mật khẩu xác nhận không khớp',
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  type={showConfirmPassword ? 'text' : 'password'}
                  label="Xác nhận mật khẩu"
                  placeholder="Nhập lại mật khẩu mới"
                  disabled={isLoading}
                  error={errors.confirmPassword?.message}
                  leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  }
                />
              )}
            />

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full shadow-lg hover:shadow-xl transition-shadow"
                loading={isLoading}
              >
                <Lock className="mr-2 h-5 w-5" />
                Đặt lại mật khẩu
              </Button>
            </div>

            {/* Back to Login */}
            <div className="text-center">
              <Link
                to="/admin/login"
                className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Quay lại đăng nhập
              </Link>
            </div>
          </form>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400">
          © 2025 EduGen Admin. All rights reserved | Design by SBA Education
        </p>
      </div>
    </div>
  );
};

export default AdminResetPassword;

