package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.response.LoginResponse;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.security.JwtTokenProvider;
import fpt.edugen_be.service.AuthenticateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuthenticateServiceImpl implements AuthenticateService {

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Override
    public LoginResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsername(),
                        loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = tokenProvider.generateToken(authentication);

        // Get role from authentication
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        String role = userDetails.getAccount().getRole() != null
                ? userDetails.getAccount().getRole().getRoleName()
                : null;

        return LoginResponse.builder()
                .token(token)
                .role(role)
                .build();
    }
}
