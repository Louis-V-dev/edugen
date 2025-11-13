package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.request.LogoutRequest;
import fpt.edugen_be.dto.request.RefreshTokenRequest;
import fpt.edugen_be.dto.response.AuthResponseDTO;

public interface AuthService {
    AuthResponseDTO login(LoginRequest loginRequest);
    AuthResponseDTO register(AccountRequest accountRequest);
    AuthResponseDTO refreshToken(RefreshTokenRequest refreshTokenRequest);
    void logout(LogoutRequest logoutRequest);
}
