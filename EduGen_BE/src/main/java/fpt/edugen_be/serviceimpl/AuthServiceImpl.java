package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.AccountConstant;
import fpt.edugen_be.constant.AuthConstant;
import fpt.edugen_be.constant.RoleConstant;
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
import fpt.edugen_be.service.EmailService;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Role;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.exception.ResourceAlreadyExistsException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.RoleRepository;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.security.JwtTokenProvider;
import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.service.AuthService;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final WalletService walletService;
    private final EmailService emailService;
    
    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;
    
    @Lazy
    @Autowired
    private DashboardService dashboardService;

    @Override
    public AuthResponseDTO login(LoginRequest loginRequest) {
        log.info(AuthConstant.LOG_INFO_ATTEMPTING_LOGIN, loginRequest.getUsername());
        
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);

            String token = tokenProvider.generateToken(authentication);

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            String role = null;

            if (userDetails.getAccount() != null && userDetails.getAccount().getRole() != null) {
                role = userDetails.getAccount().getRole().getRoleName();
                log.info(AuthConstant.LOG_INFO_USER_ROLE, role);
            }

            String refreshToken = tokenProvider.generateRefreshToken(authentication);

            log.info(AuthConstant.LOG_SUCCESS_LOGIN, loginRequest.getUsername());
            return AuthResponseDTO.builder()
                    .token(token)
                    .refreshToken(refreshToken)
                    .role(role)
                    .build();
        } catch (BadCredentialsException e) {
            log.warn(AuthConstant.LOG_FAILED_BAD_CREDENTIALS, loginRequest.getUsername());
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_INVALID_CREDENTIALS);
        }
    }

    @Override
    public AuthResponseDTO register(AccountRequest accountRequest) {
        log.info(AuthConstant.LOG_INFO_ATTEMPTING_REGISTER, accountRequest.getUsername());

        // Check if username already exists
        if (accountRepository.existsByUsername(accountRequest.getUsername())) {
            log.warn(AuthConstant.LOG_FAILED_USERNAME_EXISTS, accountRequest.getUsername());
            throw new ResourceAlreadyExistsException(AuthConstant.MESSAGE_FAILED_USERNAME_EXISTS);
        }

        // Check if email already exists
        if (accountRepository.existsByEmail(accountRequest.getEmail())) {
            log.warn(AuthConstant.LOG_FAILED_EMAIL_EXISTS, accountRequest.getEmail());
            throw new ResourceAlreadyExistsException(AuthConstant.MESSAGE_FAILED_EMAIL_EXISTS);
        }

        Role studentRole = roleRepository.findByRoleName(RoleEnum.STUDENT.name());
        if (studentRole == null) {
            throw new ResourceNotFoundException(RoleConstant.MESSAGE_FAILED_STUDENT_ROLE_NOT_FOUND);
        }

        Account account = Account.builder()
                .username(accountRequest.getUsername())
                .password(passwordEncoder.encode(accountRequest.getPassword()))
                .email(accountRequest.getEmail())
                .role(studentRole)
                .isDeleted(false)
                .build();

        Account savedAccount = accountRepository.save(account);
        log.info(AuthConstant.LOG_SUCCESS_ACCOUNT_CREATED, savedAccount.getId());

        // Chỉ khởi tạo wallet cho giáo viên, không khởi tạo cho học sinh
        // Wallet chỉ dành cho giáo viên để mua token AI
        if (!"STUDENT".equals(savedAccount.getRole().getRoleName())) {
            try {
                walletService.initializeWallet(savedAccount.getId());
                log.info(WalletConstant.LOG_INFO_INITIALIZED_WALLET, savedAccount.getId());
            } catch (Exception e) {
                log.error(WalletConstant.LOG_ERROR_INITIALIZE_WALLET, e.getMessage());
            }
        }

        // Trigger dashboard update after account creation
        dashboardService.triggerDashboardUpdate();

        // Generate token
        String token = tokenProvider.generateTokenByAccount(savedAccount);
        String refreshToken = tokenProvider.generateRefreshTokenByAccount(savedAccount);
        log.info(AuthConstant.LOG_INFO_TOKEN_GENERATED, savedAccount.getUsername());

        log.info(AuthConstant.LOG_SUCCESS_REGISTER, savedAccount.getUsername());
        return AuthResponseDTO.builder()
                .token(token)
                .refreshToken(refreshToken)
                .role(savedAccount.getRole().getRoleName())
                .build();
    }

    @Override
    public AuthResponseDTO refreshToken(RefreshTokenRequest refreshTokenRequest) {
        log.info(AuthConstant.LOG_INFO_ATTEMPTING_REFRESH);
        
        String refreshToken = refreshTokenRequest.getToken();
        
        // Validate refresh token
        if (!tokenProvider.validateRefreshToken(refreshToken)) {
            log.warn(AuthConstant.MESSAGE_FAILED_INVALID_REFRESH_TOKEN);
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_INVALID_REFRESH_TOKEN);
        }
        
        // Get username from refresh token
        String username = tokenProvider.getUsernameFromJWT(refreshToken);
        
        // Load user details
        Account account = accountRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND));
        
        // Generate new access token and refresh token
        String newAccessToken = tokenProvider.generateTokenByAccount(account);
        String newRefreshToken = tokenProvider.generateRefreshTokenByAccount(account);
        
        log.info(AuthConstant.LOG_SUCCESS_REFRESH_TOKEN, username);
        
        return AuthResponseDTO.builder()
                .token(newAccessToken)
                .refreshToken(newRefreshToken)
                .role(account.getRole().getRoleName())
                .build();
    }

    @Override
    public void logout(LogoutRequest logoutRequest) {
        String token = logoutRequest.getToken();
        
        // Validate token
        if (!tokenProvider.validateToken(token)) {
            log.warn(AuthConstant.LOG_FAILED_INVALID_TOKEN, token != null ? token.substring(0, Math.min(20, token.length())) : "null");
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_INVALID_TOKEN);
        }
        
        // Get username from token
        String username = tokenProvider.getUsernameFromJWT(token);
        log.info(AuthConstant.LOG_INFO_ATTEMPTING_LOGOUT, username);
        
        log.info(AuthConstant.LOG_SUCCESS_LOGOUT, username);
    }

    @Override
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        log.info("Attempting to process forgot password request for email: {}", request.getEmail());
        
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Email not found: {}", request.getEmail());
                    return new ResourceNotFoundException(AuthConstant.MESSAGE_FAILED_EMAIL_NOT_FOUND);
                });

        // Generate 6-digit OTP
        String otp = String.format("%06d", new java.util.Random().nextInt(1000000));
        
        // Set expiry to 10 minutes from now
        java.time.LocalDateTime expiry = java.time.LocalDateTime.now().plusMinutes(10);
        
        // Reset OTP verification status and attempts
        account.setOtp(otp);
        account.setOtpExpiry(expiry);
        account.setOtpVerified(false);
        account.setOtpAttempts(0); // Reset attempts when sending new OTP
        accountRepository.save(account);
        
        // Send OTP email
        try {
            emailService.sendOtpEmail(request.getEmail(), otp);
            log.info("OTP sent successfully to email: {}", request.getEmail());
        } catch (Exception e) {
            log.error("Failed to send OTP email: {}", e.getMessage());
            // Log OTP for development
            log.warn("OTP for {}: {} (Development mode - email sending failed)", request.getEmail(), otp);
        }
        
        return ForgotPasswordResponse.builder()
                .message(AuthConstant.MESSAGE_SUCCESS_FORGOT_PASSWORD)
                .email(request.getEmail())
                .build();
    }

    @Override
    public void verifyOtp(VerifyOtpRequest request) {
        log.info("Attempting to verify OTP for email: {}", request.getEmail());
        
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Email not found: {}", request.getEmail());
                    return new ResourceNotFoundException(AuthConstant.MESSAGE_FAILED_EMAIL_NOT_FOUND);
                });

        // Check if OTP is expired first
        if (account.getOtpExpiry() == null || 
            account.getOtpExpiry().isBefore(java.time.LocalDateTime.now())) {
            log.warn("OTP expired for email: {}", request.getEmail());
            // Clear expired OTP and reset attempts
            account.setOtp(null);
            account.setOtpExpiry(null);
            account.setOtpVerified(false);
            account.setOtpAttempts(0);
            accountRepository.save(account);
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_OTP_EXPIRED);
        }

        // Check if max attempts exceeded
        if (account.getOtpAttempts() != null && account.getOtpAttempts() >= AuthConstant.MAX_OTP_ATTEMPTS) {
            log.warn("Max OTP attempts exceeded for email: {}", request.getEmail());
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_OTP_MAX_ATTEMPTS);
        }

        // Check if OTP exists and matches
        if (account.getOtp() == null || !account.getOtp().equals(request.getOtp())) {
            // Increment attempts counter
            int currentAttempts = account.getOtpAttempts() != null ? account.getOtpAttempts() : 0;
            account.setOtpAttempts(currentAttempts + 1);
            accountRepository.save(account);
            
            int remainingAttempts = AuthConstant.MAX_OTP_ATTEMPTS - account.getOtpAttempts();
            log.warn("Invalid OTP for email: {}. Attempts: {}/{}", request.getEmail(), account.getOtpAttempts(), AuthConstant.MAX_OTP_ATTEMPTS);
            
            String errorMessage = AuthConstant.MESSAGE_FAILED_INVALID_OTP;
            if (remainingAttempts > 0) {
                errorMessage += String.format(". Còn lại %d lần thử", remainingAttempts);
            } else {
                errorMessage = AuthConstant.MESSAGE_FAILED_OTP_MAX_ATTEMPTS;
            }
            
            throw new BadCredentialsException(errorMessage);
        }

        // OTP is correct - reset attempts and mark as verified
        account.setOtpVerified(true);
        account.setOtpAttempts(0); // Reset attempts on success
        accountRepository.save(account);
        
        log.info("OTP verified successfully for email: {}", request.getEmail());
    }

    @Override
    public void resetPassword(ResetPasswordRequest request) {
        log.info("Attempting to reset password with token");
        
        Account account = accountRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> {
                    log.warn("Invalid reset token");
                    return new BadCredentialsException(AuthConstant.MESSAGE_FAILED_INVALID_RESET_TOKEN);
                });

        // Check if token is expired
        if (account.getResetTokenExpiry() == null || 
            account.getResetTokenExpiry().isBefore(java.time.LocalDateTime.now())) {
            log.warn("Reset token expired for account: {}", account.getUsername());
            // Clear expired token
            account.setResetToken(null);
            account.setResetTokenExpiry(null);
            accountRepository.save(account);
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_RESET_TOKEN_EXPIRED);
        }

        // Update password
        account.setPassword(passwordEncoder.encode(request.getNewPassword()));
        
        // Clear reset token
        account.setResetToken(null);
        account.setResetTokenExpiry(null);
        
        accountRepository.save(account);
        
        log.info("Password reset successfully for account: {}", account.getUsername());
    }

    @Override
    public void resetPasswordWithOtp(ResetPasswordWithOtpRequest request) {
        log.info("Attempting to reset password with OTP for email: {}", request.getEmail());
        
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Email not found: {}", request.getEmail());
                    return new ResourceNotFoundException(AuthConstant.MESSAGE_FAILED_EMAIL_NOT_FOUND);
                });

        // Check if OTP is verified
        if (account.getOtpVerified() == null || !account.getOtpVerified()) {
            log.warn("OTP not verified for email: {}", request.getEmail());
            throw new BadCredentialsException(AuthConstant.MESSAGE_FAILED_OTP_NOT_VERIFIED);
        }

        // Update password
        account.setPassword(passwordEncoder.encode(request.getNewPassword()));
        
        // Clear OTP data
        account.setOtp(null);
        account.setOtpExpiry(null);
        account.setOtpVerified(false);
        
        accountRepository.save(account);
        
        log.info("Password reset successfully with OTP for account: {}", account.getUsername());
    }
}

