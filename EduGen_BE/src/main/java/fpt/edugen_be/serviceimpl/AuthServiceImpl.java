package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.AccountConstant;
import fpt.edugen_be.constant.AuthConstant;
import fpt.edugen_be.constant.RoleConstant;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.request.LogoutRequest;
import fpt.edugen_be.dto.request.RefreshTokenRequest;
import fpt.edugen_be.dto.response.AuthResponseDTO;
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
}

