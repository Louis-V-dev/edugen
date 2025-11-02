package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.response.LoginResponse;

public interface AuthenticateService {
    LoginResponse login(LoginRequest loginRequest);
}
