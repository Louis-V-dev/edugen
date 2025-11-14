import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, BookOpen, Shield } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Card } from '../../../components/common/Card';
import { authService } from '../../../services/authService';
import { notify } from '../../../components/common/Toast';
import type { ForgotPasswordRequest } from '../../../types/admin/auth';

const AdminForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordRequest>({
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordRequest) => {
    try {
      setIsLoading(true);
      const response = await authService.forgotPassword(data);
      
      // Check response status and success flag
      if (response.status >= 400) {
        // Error response (4xx)
        const errorMessage = response.data?.message || 'Không thể gửi mã OTP';
        notify.error(errorMessage);
        return;
      }
      
      if (response.data?.success) {
        notify.success(response.data.message || 'Mã OTP đã được gửi đến email của bạn.');
        // Navigate to verify OTP page with email
        navigate(`/admin/verify-otp?email=${encodeURIComponent(data.email)}`);
      } else {
        // Response không thành công
        const errorMessage = response.data?.message || 'Không thể gửi mã OTP';
        notify.error(errorMessage);
      }
    } catch (error: any) {
      // Network errors or 5xx errors
      const errorMessage = error.response?.data?.message || error.message || 'Không thể gửi mã OTP';
      notify.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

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
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Quên mật khẩu</h2>
          <p className="text-base text-gray-600">
            Nhập email của bạn để nhận mã OTP đặt lại mật khẩu
          </p>
        </div>

        {/* Forgot Password Form Card */}
        <Card className="p-8 shadow-xl border-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'Vui lòng nhập email',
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
                  disabled={isLoading}
                  error={errors.email?.message}
                  leftIcon={<Mail className="h-5 w-5 text-gray-400" />}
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
                <Mail className="mr-2 h-5 w-5" />
                Gửi mã OTP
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

export default AdminForgotPassword;

