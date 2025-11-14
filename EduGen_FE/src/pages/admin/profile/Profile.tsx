import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Shield, Edit, Lock, Eye, EyeOff } from 'lucide-react';
import { accountService } from '../../../services/accountService';
import { authService } from '../../../services/authService';
import { notify } from '../../../components/common/Toast';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { useForm, Controller } from 'react-hook-form';
import type { AccountResponse, ChangePasswordRequest } from '../../../types/account';
import type { VerifyOtpRequest, ResetPasswordWithOtpRequest, ForgotPasswordRequest } from '../../../types/admin/auth';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [account, setAccount] = useState<AccountResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Forgot password states
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [showNewPasswordForgot, setShowNewPasswordForgot] = useState(false);
  const [showConfirmPasswordForgot, setShowConfirmPasswordForgot] = useState(false);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<ChangePasswordRequest>({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPassword = watch('newPassword');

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

  const onSubmitChangePassword = async (data: ChangePasswordRequest) => {
    if (data.newPassword !== data.confirmPassword) {
      notify.error('Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }

    try {
      setIsChangingPassword(true);
      await accountService.updateCurrentUserPassword(data);
      notify.success('Đổi mật khẩu thành công');
      setShowChangePassword(false);
      reset();
    } catch (error: any) {
      notify.error(error.message || 'Không thể đổi mật khẩu');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!account?.email) {
      notify.error('Email không tồn tại. Vui lòng cập nhật email trước.');
      return;
    }

    try {
      setIsSendingOtp(true);
      const request: ForgotPasswordRequest = { email: account.email };
      const response = await authService.forgotPassword(request);
      
      // Check response status and success flag
      if (response.status >= 400) {
        // Error response (4xx) - email không tồn tại hoặc lỗi khác
        const errorMessage = response.data?.message || 'Email không tồn tại trong hệ thống';
        notify.error(errorMessage);
        return;
      }
      
      if (response.data?.success) {
        notify.success('Mã OTP đã được gửi đến email của bạn');
        setShowForgotPassword(true);
        setShowChangePassword(false);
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
      setIsSendingOtp(false);
    }
  };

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

    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split('').concat(Array(6 - pastedData.length).fill(''));
      setOtp(newOtp);
      const nextIndex = Math.min(pastedData.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    if (!account?.email) {
      notify.error('Email không tồn tại');
      return;
    }

    const otpString = otp.join('');
    if (otpString.length !== 6) {
      notify.error('Vui lòng nhập đầy đủ 6 số OTP');
      return;
    }

    try {
      setIsVerifyingOtp(true);
      const request: VerifyOtpRequest = {
        email: account.email,
        otp: otpString,
      };
      
      const response = await authService.verifyOtp(request);
      
      if (response.status < 400 && response.data?.success) {
        notify.success('Xác thực OTP thành công');
        setOtpVerified(true);
        setIsBlocked(false);
        setRemainingAttempts(null);
      } else {
        const errorMessage = response.data?.message || 'OTP không đúng';
        if (errorMessage.includes('còn lại')) {
          const match = errorMessage.match(/(\d+)/);
          if (match) {
            const attempts = parseInt(match[1]);
            setRemainingAttempts(attempts);
            notify.error(errorMessage);
          } else {
            notify.error(errorMessage);
          }
        } else if (errorMessage.includes('quá nhiều lần')) {
          setIsBlocked(true);
          notify.error(errorMessage);
        } else {
          notify.error(errorMessage);
        }
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Không thể xác thực OTP';
      if (errorMessage.includes('còn lại')) {
        const match = errorMessage.match(/(\d+)/);
        if (match) {
          const attempts = parseInt(match[1]);
          setRemainingAttempts(attempts);
        }
        notify.error(errorMessage);
      } else if (errorMessage.includes('quá nhiều lần')) {
        setIsBlocked(true);
        notify.error(errorMessage);
      } else {
        notify.error(errorMessage);
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    await handleForgotPassword();
    setOtp(['', '', '', '', '', '']);
    setOtpVerified(false);
    setIsBlocked(false);
    setRemainingAttempts(null);
  };

  const handleResetPasswordWithOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!account?.email) {
      notify.error('Email không tồn tại');
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!newPassword || !confirmPassword) {
      notify.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    if (newPassword.length < 6) {
      notify.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(newPassword)) {
      notify.error('Mật khẩu phải chứa ít nhất một chữ hoa, một chữ thường và một số');
      return;
    }

    if (newPassword !== confirmPassword) {
      notify.error('Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }

    try {
      setIsResettingPassword(true);
      const request: ResetPasswordWithOtpRequest = {
        email: account.email,
        newPassword: newPassword,
      };
      
      const response = await authService.resetPasswordWithOtp(request);
      
      if (response.status < 400 && response.data?.success) {
        notify.success('Đặt lại mật khẩu thành công');
        setShowForgotPassword(false);
        setShowChangePassword(false);
        setOtpVerified(false);
        setOtp(['', '', '', '', '', '']);
        form.reset();
      } else {
        notify.error(response.data?.message || 'Không thể đặt lại mật khẩu');
      }
    } catch (error: any) {
      notify.error(error.message || 'Không thể đặt lại mật khẩu');
    } finally {
      setIsResettingPassword(false);
    }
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
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            <span>Quay lại</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
          <p className="text-gray-600 mt-2">Xem và quản lý thông tin tài khoản của bạn</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Avatar Section */}
          <div className="bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 px-8 py-10">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
                <span className="text-4xl font-bold text-primary-600">
                  {getInitials(account.username)}
                </span>
              </div>
              <div className="text-white">
                <h2 className="text-3xl font-bold">{account.username}</h2>
                <p className="text-primary-100 mt-2 text-lg">{account.email || 'Chưa cập nhật email'}</p>
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Username */}
              <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <User className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-500 mb-1">Tên đăng nhập</p>
                  <p className="text-lg font-semibold text-gray-900">{account.username}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Mail className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
                  <p className="text-lg font-semibold text-gray-900 break-words">
                    {account.email || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              {/* Role */}
              <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors md:col-span-2">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-500 mb-2">Vai trò</p>
                  <span className="inline-block px-4 py-2 text-sm font-semibold rounded-full bg-primary-100 text-primary-700">
                    {getRoleDisplayName(account.roleName)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-gray-200 space-y-4">
              <div className="flex gap-4">
                <button
                  onClick={() => navigate('/admin/profile/edit')}
                  className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-md hover:shadow-lg"
                >
                  <Edit className="h-5 w-5 mr-2" />
                  <span>Chỉnh sửa hồ sơ</span>
                </button>
                <button
                  onClick={() => setShowChangePassword(!showChangePassword)}
                  className="inline-flex items-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors shadow-md hover:shadow-lg"
                >
                  <Lock className="h-5 w-5 mr-2" />
                  <span>{showChangePassword ? 'Ẩn đổi mật khẩu' : 'Đổi mật khẩu'}</span>
                </button>
              </div>

              {/* Change Password Form */}
              {showChangePassword && (
                <div className="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Đổi mật khẩu</h3>
                  <form onSubmit={handleSubmit(onSubmitChangePassword)} className="space-y-4">
                    {/* Current Password */}
                    <div>
                      <Controller
                        name="currentPassword"
                        control={control}
                        rules={{
                          required: 'Vui lòng nhập mật khẩu hiện tại',
                        }}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type={showCurrentPassword ? 'text' : 'password'}
                            label="Mật khẩu hiện tại"
                            placeholder="Nhập mật khẩu hiện tại"
                            disabled={isChangingPassword}
                            error={errors.currentPassword?.message}
                            leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                            rightIcon={
                              <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                {showCurrentPassword ? (
                                  <EyeOff className="h-5 w-5" />
                                ) : (
                                  <Eye className="h-5 w-5" />
                                )}
                              </button>
                            }
                          />
                        )}
                      />
                      <div className="mt-2 text-right">
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={isSendingOtp || isChangingPassword}
                          className="text-sm text-primary-600 hover:text-primary-700 underline disabled:text-gray-400"
                        >
                          {isSendingOtp ? 'Đang gửi...' : 'Quên mật khẩu?'}
                        </button>
                      </div>
                    </div>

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
                          type={showNewPassword ? 'text' : 'password'}
                          label="Mật khẩu mới"
                          placeholder="Nhập mật khẩu mới"
                          disabled={isChangingPassword}
                          error={errors.newPassword?.message}
                          leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                          rightIcon={
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              {showNewPassword ? (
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
                          disabled={isChangingPassword}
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
                    <div className="flex justify-end gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowChangePassword(false);
                          reset();
                        }}
                        disabled={isChangingPassword}
                      >
                        Hủy
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        loading={isChangingPassword}
                        disabled={isChangingPassword}
                      >
                        <Lock className="h-4 w-4 mr-2" />
                        Đổi mật khẩu
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Forgot Password Form (OTP + Reset) */}
              {showForgotPassword && (
                <div className="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Đặt lại mật khẩu</h3>
                  
                  {!otpVerified ? (
                    <div className="space-y-4">
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">
                          Mã OTP đã được gửi đến email: <span className="font-semibold">{account.email}</span>
                        </p>
                        <p className="text-sm text-gray-500">Vui lòng nhập mã OTP 6 số để xác thực</p>
                      </div>

                      {/* OTP Input */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Mã OTP
                        </label>
                        <div className="flex gap-2 justify-center">
                          {otp.map((digit, index) => (
                            <input
                              key={index}
                              ref={(el) => {
                                otpInputRefs.current[index] = el;
                              }}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => handleOtpChange(index, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(index, e)}
                              onPaste={index === 0 ? handleOtpPaste : undefined}
                              disabled={isVerifyingOtp || isBlocked}
                              className={`w-12 h-12 text-center text-lg font-semibold border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                                isBlocked ? 'bg-gray-100 border-gray-300 cursor-not-allowed' : 'border-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        {remainingAttempts !== null && remainingAttempts > 0 && (
                          <p className="mt-2 text-sm text-orange-600">
                            Còn lại {remainingAttempts} lần thử
                          </p>
                        )}
                        {isBlocked && (
                          <p className="mt-2 text-sm text-red-600">
                            Bạn đã nhập sai OTP quá nhiều lần. Vui lòng yêu cầu mã OTP mới
                          </p>
                        )}
                      </div>

                      {/* Verify OTP Button */}
                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setShowForgotPassword(false);
                            setOtp(['', '', '', '', '', '']);
                            setIsBlocked(false);
                            setRemainingAttempts(null);
                          }}
                          disabled={isVerifyingOtp}
                        >
                          Hủy
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          onClick={handleVerifyOtp}
                          loading={isVerifyingOtp}
                          disabled={isVerifyingOtp || isBlocked || otp.join('').length !== 6}
                        >
                          Xác thực OTP
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleResendOtp}
                          disabled={isSendingOtp || isVerifyingOtp}
                        >
                          {isSendingOtp ? 'Đang gửi...' : 'Gửi lại mã OTP'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleResetPasswordWithOtp} className="space-y-4">
                      <p className="text-sm text-green-600 mb-4">
                        ✓ OTP đã được xác thực. Vui lòng nhập mật khẩu mới
                      </p>

                      {/* New Password */}
                      <Input
                        name="newPassword"
                        type={showNewPasswordForgot ? 'text' : 'password'}
                        label="Mật khẩu mới"
                        placeholder="Nhập mật khẩu mới"
                        disabled={isResettingPassword}
                        required
                        leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowNewPasswordForgot(!showNewPasswordForgot)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {showNewPasswordForgot ? (
                              <EyeOff className="h-5 w-5" />
                            ) : (
                              <Eye className="h-5 w-5" />
                            )}
                          </button>
                        }
                      />

                      {/* Confirm Password */}
                      <Input
                        name="confirmPassword"
                        type={showConfirmPasswordForgot ? 'text' : 'password'}
                        label="Xác nhận mật khẩu"
                        placeholder="Nhập lại mật khẩu mới"
                        disabled={isResettingPassword}
                        required
                        leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowConfirmPasswordForgot(!showConfirmPasswordForgot)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {showConfirmPasswordForgot ? (
                              <EyeOff className="h-5 w-5" />
                            ) : (
                              <Eye className="h-5 w-5" />
                            )}
                          </button>
                        }
                      />

                      {/* Submit Button */}
                      <div className="flex justify-end gap-3 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setShowForgotPassword(false);
                            setOtpVerified(false);
                            setOtp(['', '', '', '', '', '']);
                          }}
                          disabled={isResettingPassword}
                        >
                          Hủy
                        </Button>
                        <Button
                          type="submit"
                          variant="primary"
                          loading={isResettingPassword}
                          disabled={isResettingPassword}
                        >
                          <Lock className="h-4 w-4 mr-2" />
                          Đặt lại mật khẩu
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
