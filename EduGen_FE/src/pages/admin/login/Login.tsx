import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, User, Lock, Eye, EyeOff, BookOpen, Shield } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Card } from '../../../components/common/Card';
import { useAuth } from '../../../hooks/useAuth';
import type { LoginRequest } from '../../../types/admin/auth';

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth({ type: 'admin' });
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  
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
    <div className="min-h-screen animated-gradient flex auth-page">
      {/* Left Panel - Welcome Section */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex flex-col justify-center items-center px-12 text-white text-center">
          <div className="mb-8">
            <div className="flex flex-col items-center space-y-3 mb-6">
              <div className="p-3 bg-white rounded-xl shadow-lg">
                <BookOpen className="h-8 w-8 text-primary-600" />
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold">EduGen</span>
                <div className="mt-1">
                  <span className="text-sm bg-white/20 px-3 py-1 rounded-full">BẢNG ĐIỀU KHIỂN</span>
                </div>
              </div>
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-4">
            Chào mừng trở lại!
          </h1>
          <p className="text-lg text-white/90 max-w-md">
            Quản lý hệ thống EduGen một cách chuyên nghiệp và hiệu quả
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <Card className="p-8 shadow-xl border-0">
            {/* Icon Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-600 rounded-xl mb-4">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Đăng nhập quản trị</h2>
              <p className="text-sm text-gray-600">Đăng nhập vào tài khoản quản trị của bạn</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Username */}
              <Controller
                name="username"
                control={control}
                rules={{ required: 'Vui lòng nhập tên đăng nhập' }}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Email"
                    placeholder="Nhập email của bạn"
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
                    type={showPassword ? 'text' : 'password'}
                    label="Mật khẩu"
                    placeholder="Nhập mật khẩu"
                    disabled={isLoading}
                    error={errors.password?.message}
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

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-r from-primary-600 to-primary-700"
                  loading={isLoading}
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Đăng nhập
                </Button>
              </div>

              {/* Forgot Password Link */}
              <div className="text-right">
                <Link
                  to="/admin/forgot-password"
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
                  <span className="px-4 bg-white text-gray-500">HOẶC</span>
                </div>
              </div>

              {/* Login as Customer Button */}
              <div>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  <User className="h-5 w-5 mr-2 text-gray-500" />
                  Đăng nhập như khách hàng
                </button>
              </div>
            </form>
          </Card>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-6">
            © 2025 EduGen Admin. All rights reserved | Design by SBA Education
          </p>
        </div>
      </div>
    </div>
  );
};
