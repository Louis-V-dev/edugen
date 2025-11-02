package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.AuthConstant;
import fpt.edugen_be.dto.request.LoginRequest;
import fpt.edugen_be.dto.response.LoginResponse;
import fpt.edugen_be.service.AuthenticateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = AuthConstant.SWAGGER_TAG_NAME, description = AuthConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(AuthConstant.API_BASE_PATH)
public class AuthController {

    @Autowired
    private AuthenticateService authenticateService;

    @Operation(summary = "Đăng nhập người dùng", description = "Xác thực người dùng và trả về JWT token nếu thành công.")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(ApiResponse.<LoginResponse>builder()
                .data(authenticateService.login(loginRequest))
                .success(true)
                .message("Login Thành Công")
                .build());
    }
}
