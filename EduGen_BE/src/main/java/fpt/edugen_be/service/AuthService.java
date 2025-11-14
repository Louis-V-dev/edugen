package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.ForgotPasswordRequest;
import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.request.LogoutRequest;
import fpt.edugen_be.dto.request.RefreshTokenRequest;
import fpt.edugen_be.dto.request.ResetPasswordRequest;
import fpt.edugen_be.dto.request.ResetPasswordWithOtpRequest;
import fpt.edugen_be.dto.request.VerifyOtpRequest;
import fpt.edugen_be.dto.response.AuthResponseDTO;
import fpt.edugen_be.dto.response.ForgotPasswordResponse;

public interface AuthService {
    AuthResponseDTO login(LoginRequest loginRequest);
    AuthResponseDTO register(AccountRequest accountRequest);
    AuthResponseDTO refreshToken(RefreshTokenRequest refreshTokenRequest);
    void logout(LogoutRequest logoutRequest);
    ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request);
    void verifyOtp(VerifyOtpRequest request);
    void resetPassword(ResetPasswordRequest request);
    void resetPasswordWithOtp(ResetPasswordWithOtpRequest request);
}
