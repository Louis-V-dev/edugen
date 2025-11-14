import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, ArrowLeft, Shield, KeyRound } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { authService } from '../../../services/authService';
import { notify } from '../../../components/common/Toast';
import type { VerifyOtpRequest, ForgotPasswordRequest } from '../../../types/admin/auth';

const AdminVerifyOtp: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const email = searchParams.get('email');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) {
      notify.error('Email không hợp lệ');
      navigate('/admin/forgot-password');
    }
  }, [email, navigate]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    
    if (!/^\d*$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split('').concat(Array(6 - pastedData.length).fill(''));
      setOtp(newOtp);
      inputRefs.current[Math.min(pastedData.length - 1, 5)]?.focus();
    }
  };

  const onSubmit = async () => {
    if (!email) {
      notify.error('Email không hợp lệ');
      return;
    }

    const otpString = otp.join('');
    if (otpString.length !== 6) {
      notify.error('Vui lòng nhập đầy đủ 6 chữ số OTP');
      return;
    }

    try {
      setIsLoading(true);
      const response = await authService.verifyOtp({
        email: email,
        otp: otpString,
      });
      
      // Check if response is successful
      if (response.status >= 200 && response.status < 300 && response.data?.success) {
        notify.success(response.data.message || 'Xác thực OTP thành công');
        navigate(`/admin/reset-password?email=${encodeURIComponent(email)}`);
        return;
      }
      
      // Handle error response (401, 400, etc.)
      const errorMessage = response.data?.message || 'OTP không hợp lệ';
      notify.error(errorMessage);
      
      // Check if blocked (max attempts exceeded)
      if (errorMessage.includes('quá nhiều lần') || errorMessage.includes('yêu cầu mã OTP mới')) {
        setIsBlocked(true);
        setRemainingAttempts(0);
      } else {
        // Extract remaining attempts from error message
        const attemptsMatch = errorMessage.match(/Còn lại (\d+) lần thử/);
        if (attemptsMatch) {
          const remaining = parseInt(attemptsMatch[1]);
          setRemainingAttempts(remaining);
        } else {
          // If no attempts info, assume it's just invalid OTP
          setRemainingAttempts(null);
        }
      }
      
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error: any) {
      console.error('Verify OTP error:', error);
      
      // Parse error message from response
      let errorMessage = 'OTP không hợp lệ';
      if (error.response?.data) {
        if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Show error notification
      notify.error(errorMessage);
      
      // Check if blocked (max attempts exceeded)
      if (errorMessage.includes('quá nhiều lần') || errorMessage.includes('yêu cầu mã OTP mới')) {
        setIsBlocked(true);
        setRemainingAttempts(0);
      } else {
        // Extract remaining attempts from error message
        const attemptsMatch = errorMessage.match(/Còn lại (\d+) lần thử/);
        if (attemptsMatch) {
          const remaining = parseInt(attemptsMatch[1]);
          setRemainingAttempts(remaining);
        } else {
          // If no attempts info, assume it's just invalid OTP
          setRemainingAttempts(null);
        }
      }
      
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  if (!email) {
    return null;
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
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Xác thực OTP</h2>
          <p className="text-base text-gray-600">
            Nhập mã OTP đã được gửi đến <span className="font-semibold">{email}</span>
          </p>
        </div>

        {/* Verify OTP Form Card */}
        <Card className="p-8 shadow-xl border-0">
          <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-6">
            {/* OTP Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                Mã OTP (6 chữ số)
              </label>
              <div className="flex justify-center gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    disabled={isLoading || isBlocked}
                    className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-lg transition-colors ${
                      isBlocked 
                        ? 'border-red-300 bg-red-50 cursor-not-allowed' 
                        : 'border-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full shadow-lg hover:shadow-xl transition-shadow"
                loading={isLoading}
                disabled={isBlocked}
              >
                <KeyRound className="mr-2 h-5 w-5" />
                {isBlocked ? 'Đã vượt quá số lần thử' : 'Xác thực OTP'}
              </Button>
            </div>

            {/* Remaining Attempts Warning */}
            {remainingAttempts !== null && remainingAttempts > 0 && !isBlocked && (
              <div className="text-center">
                <p className="text-sm text-amber-600 font-medium">
                  Còn lại {remainingAttempts} lần thử
                </p>
              </div>
            )}

            {/* Blocked Message */}
            {isBlocked && (
              <div className="text-center p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 font-medium">
                  Bạn đã nhập sai OTP quá nhiều lần. Vui lòng yêu cầu mã OTP mới.
                </p>
              </div>
            )}

            {/* Resend OTP */}
            <div className="text-center">
              <button
                type="button"
                onClick={async () => {
                  try {
                    setIsLoading(true);
                    const response = await authService.forgotPassword({ email: email || '' });
                    if (response.data?.success) {
                      notify.success('Mã OTP mới đã được gửi đến email của bạn.');
                      setOtp(['', '', '', '', '', '']);
                      setIsBlocked(false);
                      setRemainingAttempts(null);
                      inputRefs.current[0]?.focus();
                    }
                  } catch (error: any) {
                    notify.error(error.response?.data?.message || 'Không thể gửi lại mã OTP');
                  } finally {
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading}
                className="text-sm text-primary-600 hover:text-primary-700 transition-colors disabled:opacity-50"
              >
                {isBlocked ? 'Yêu cầu mã OTP mới' : 'Gửi lại mã OTP'}
              </button>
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

export default AdminVerifyOtp;

