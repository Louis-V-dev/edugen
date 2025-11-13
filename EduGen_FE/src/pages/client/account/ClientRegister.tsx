import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { UserPlus, BookOpen, Mail, Lock } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Card } from '../../../components/common/Card';
import { useAuth } from '../../../hooks/useAuth';
import type { RegisterUserRequest } from '../../../types/admin/auth';
import { notify } from '../../../components/common/Toast';

interface RegisterFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const ClientRegister: React.FC = () => {
  const { registerUser, isLoading } = useAuth({ type: 'client' });
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setError(null);
    try {
      const registerData: RegisterUserRequest = {
        username: data.username.trim(),
        email: data.email.trim(),
        password: data.password,
      };
      
      await registerUser(registerData);
    } catch (err: any) {
      console.error('Error registering:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
        notify.error(err.response.data.message);
      }
    }
  };

  return (
    <div className="h-screen animated-gradient flex items-center justify-center px-4 sm:px-6 lg:px-8 auth-page">
      <div className="max-w-md w-full max-h-[95vh] flex flex-col">
        {/* Logo/Brand Section */}
        <div className="text-center mb-6 flex-shrink-0">
          <Link to="/" className="inline-flex items-center justify-center mb-4 group">
            <div className="flex items-center space-x-3 group-hover:scale-105 transition-transform duration-200">
              <div className="p-2 bg-primary-600 rounded-xl shadow-lg">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-primary-600">EduGen</span>
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Đăng ký tài khoản</h2>
          <p className="text-sm text-gray-600">
            Tạo tài khoản mới để bắt đầu sử dụng hệ thống
          </p>
        </div>

        {/* Register Form Card */}
        <Card className="p-6 shadow-xl border-0 flex-1 overflow-y-auto auth-page-content">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <p className="text-xs text-red-800 font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Username */}
            <Controller
              name="username"
              control={control}
              rules={{ 
                required: 'Vui lòng nhập tên đăng nhập',
                minLength: {
                  value: 3,
                  message: 'Tên đăng nhập phải có ít nhất 3 ký tự'
                }
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Tên đăng nhập"
                  placeholder="Nhập tên đăng nhập"
                  disabled={isLoading}
                  error={errors.username?.message}
                  leftIcon={<UserPlus className="h-5 w-5 text-gray-400" />}
                />
              )}
            />

            {/* Email */}
            <Controller
              name="email"
              control={control}
              rules={{ 
                required: 'Vui lòng nhập email',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Email không hợp lệ'
                }
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  type="email"
                  label="Email"
                  placeholder="Nhập email của bạn"
                  disabled={isLoading}
                  error={errors.email?.message}
                  leftIcon={<Mail className="h-5 w-5 text-gray-400" />}
                />
              )}
            />

            {/* Password */}
            <Controller
              name="password"
              control={control}
              rules={{ 
                required: 'Vui lòng nhập mật khẩu',
                minLength: {
                  value: 6,
                  message: 'Mật khẩu phải có ít nhất 6 ký tự'
                }
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  type="password"
                  label="Mật khẩu"
                  placeholder="Nhập mật khẩu"
                  disabled={isLoading}
                  error={errors.password?.message}
                  leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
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
                  value === password || 'Mật khẩu xác nhận không khớp'
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  type="password"
                  label="Xác nhận mật khẩu"
                  placeholder="Nhập lại mật khẩu"
                  disabled={isLoading}
                  error={errors.confirmPassword?.message}
                  leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                />
              )}
            />

            {/* Submit Button */}
            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full shadow-lg hover:shadow-xl transition-shadow"
                loading={isLoading}
              >
                <UserPlus className="mr-2 h-5 w-5" />
                Đăng ký
              </Button>
            </div>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">hoặc</span>
              </div>
            </div>

            {/* Login Link */}
            <div className="text-center pb-2">
              <p className="text-sm text-gray-600">
                Đã có tài khoản?{' '}
                <Link 
                  to="/login" 
                  className="font-semibold text-primary-600 hover:text-primary-700 transition-colors underline-offset-4 hover:underline"
                >
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </form>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-4 flex-shrink-0">
          © 2025 EduGen System. All rights reserved | Design by SBA Education
        </p>
      </div>
    </div>
  );
};

export default ClientRegister;
