import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { LogIn, BookOpen, User, Lock } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Card } from '../../../components/common/Card';
import { useAuth } from '../../../hooks/useAuth';
import type { LoginRequest } from '../../../types/admin/auth';

const ClientLogin: React.FC = () => {
  const { login, isLoading } = useAuth({ type: 'client' });
  
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginRequest) => {
    try {
      await login(data);
    } catch (err: any) {
      console.error('Error logging in:', err);
    }
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 auth-page">
      <div className="max-w-md w-full space-y-8">
        {/* Logo/Brand Section */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center justify-center mb-8 group">
            <div className="flex items-center space-x-3 group-hover:scale-105 transition-transform duration-200">
              <div className="p-2 bg-primary-600 rounded-xl shadow-lg">
                <BookOpen className="h-10 w-10 text-white" />
              </div>
              <span className="text-4xl font-bold text-primary-600">EduGen</span>
            </div>
          </Link>
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Đăng nhập</h2>
          <p className="text-base text-gray-600">
            Đăng nhập vào tài khoản của bạn để tiếp tục
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="p-8 shadow-xl border-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Username */}
            <Controller
              name="username"
              control={control}
              rules={{ required: 'Vui lòng nhập tên đăng nhập' }}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Tên đăng nhập"
                  placeholder="Nhập tên đăng nhập"
                  disabled={isLoading}
                  error={errors.username?.message}
                  leftIcon={<User className="h-5 w-5 text-gray-400" />}
                />
              )}
            />

            {/* Password */}
            <Controller
              name="password"
              control={control}
              rules={{ required: 'Vui lòng nhập mật khẩu' }}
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

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full shadow-lg hover:shadow-xl transition-shadow"
                loading={isLoading}
              >
                <LogIn className="mr-2 h-5 w-5" />
                Đăng nhập
              </Button>
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-sm text-primary-600 hover:text-primary-700 transition-colors underline-offset-4 hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">hoặc</span>
              </div>
            </div>

            {/* Register Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Chưa có tài khoản?{' '}
                <Link 
                  to="/register" 
                  className="font-semibold text-primary-600 hover:text-primary-700 transition-colors underline-offset-4 hover:underline"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </form>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400">
          © 2025 EduGen System. All rights reserved | Design by SBA Education
        </p>
      </div>
    </div>
  );
};

export default ClientLogin;
