package fpt.edugen_be.controller;
import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.AuthConstant;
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
import fpt.edugen_be.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@Tag(name = AuthConstant.SWAGGER_TAG_NAME, description = AuthConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(AuthConstant.API_BASE_PATH)
@AllArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Đăng nhập người dùng", description = "Xác thực người dùng và trả về JWT token nếu thành công.")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponseDTO>> login(@RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(ApiResponse.<AuthResponseDTO>builder()
                .data(authService.login(loginRequest))
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_LOGIN)
                .build());
    }

    @Operation(summary = "Đăng ký tài khoản mới", description = "Tạo tài khoản học sinh mới trong hệ thống.")
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponseDTO>> register(@RequestBody AccountRequest registerRequest) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<AuthResponseDTO>builder()
                        .data(authService.register(registerRequest))
                        .success(true)
                        .message(AuthConstant.MESSAGE_SUCCESS_REGISTER)
                        .build());
    }

    @Operation(summary = "Làm mới token", description = "Sử dụng refresh token để lấy access token mới.")
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponseDTO>> refreshToken(@RequestBody RefreshTokenRequest refreshTokenRequest) {
        return ResponseEntity.ok(ApiResponse.<AuthResponseDTO>builder()
                .data(authService.refreshToken(refreshTokenRequest))
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_REFRESH_TOKEN)
                .build());
    }

    @Operation(summary = "Đăng xuất người dùng", description = "Đăng xuất người dùng hiện tại.")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout(@RequestBody LogoutRequest logoutRequest) {
        authService.logout(logoutRequest);
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .data(AuthConstant.MESSAGE_SUCCESS_LOGOUT)
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_LOGOUT)
                .build());
    }

    @Operation(summary = "Quên mật khẩu", description = "Gửi email đặt lại mật khẩu cho người dùng.")
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<ForgotPasswordResponse>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        ForgotPasswordResponse response = authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.<ForgotPasswordResponse>builder()
                .data(response)
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_FORGOT_PASSWORD)
                .build());
    }

    @Operation(summary = "Đặt lại mật khẩu", description = "Đặt lại mật khẩu mới bằng token.")
    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .data(AuthConstant.MESSAGE_SUCCESS_RESET_PASSWORD)
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_RESET_PASSWORD)
                .build());
    }

    @Operation(summary = "Xác thực OTP", description = "Xác thực mã OTP để đặt lại mật khẩu.")
    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<String>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        authService.verifyOtp(request);
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .data(AuthConstant.MESSAGE_SUCCESS_VERIFY_OTP)
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_VERIFY_OTP)
                .build());
    }

    @Operation(summary = "Đặt lại mật khẩu với OTP", description = "Đặt lại mật khẩu mới sau khi đã xác thực OTP.")
    @PostMapping("/reset-password-with-otp")
    public ResponseEntity<ApiResponse<String>> resetPasswordWithOtp(@Valid @RequestBody ResetPasswordWithOtpRequest request) {
        authService.resetPasswordWithOtp(request);
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .data(AuthConstant.MESSAGE_SUCCESS_RESET_PASSWORD)
                .success(true)
                .message(AuthConstant.MESSAGE_SUCCESS_RESET_PASSWORD)
                .build());
    }
}
