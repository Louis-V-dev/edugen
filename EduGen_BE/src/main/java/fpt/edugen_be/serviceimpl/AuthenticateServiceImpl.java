package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.response.LoginResponse;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.security.JwtTokenProvider;
import fpt.edugen_be.service.AuthenticateService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class AuthenticateServiceImpl implements AuthenticateService {

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Override
    public LoginResponse login(LoginRequest loginRequest) {
        log.info("Attempting login for username: {}", loginRequest.getUsername());
        
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
            log.info("Authentication successful for username: {}", loginRequest.getUsername());

            String token = tokenProvider.generateToken(authentication);
            log.info("Token generated successfully for username: {}", loginRequest.getUsername());

            // Extract role from authentication
            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            String role = null;
            if (userDetails.getAccount() != null && userDetails.getAccount().getRole() != null) {
                role = userDetails.getAccount().getRole().getRoleName();
                log.info("User role: {}", role);
            }

            return LoginResponse.builder()
                    .token(token)
                    .role(role)
                    .build();
        } catch (BadCredentialsException e) {
            log.warn("Bad credentials for username: {}", loginRequest.getUsername());
            throw new BadCredentialsException("Tên đăng nhập hoặc mật khẩu không đúng");
        } catch (Exception e) {
            log.error("Login failed for username: {}, error: {}", loginRequest.getUsername(), e.getMessage(), e);
            throw new RuntimeException("Đăng nhập thất bại: " + e.getMessage(), e);
        }
    }
}
