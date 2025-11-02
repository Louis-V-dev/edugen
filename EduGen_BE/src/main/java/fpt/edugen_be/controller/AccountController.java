package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.AccountConstant;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import fpt.edugen_be.service.AccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Quản lý tài khoản", description = "API để quản lý thông tin tài khoản")
@RequestMapping(AccountConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    @Operation(summary = "Lấy danh sách tất cả tài khoản")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAllAccounts() {
        List<AccountResponse> accounts = accountService.findAll();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách tài khoản thành công", accounts));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin tài khoản theo ID")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccountById(@PathVariable UUID id) {
        AccountResponse account = accountService.findByIdResponse(id);
        return ResponseEntity.ok(ApiResponse.success("Lấy thông tin tài khoản thành công", account));
    }

    @PostMapping
    @Operation(summary = "Tạo mới tài khoản")
    public ResponseEntity<ApiResponse<AccountResponse>> createAccount(@Valid @RequestBody AccountRequest request) {
        AccountResponse account = accountService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Tạo tài khoản thành công", account));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật tài khoản")
    public ResponseEntity<ApiResponse<AccountResponse>> updateAccount(
            @PathVariable UUID id,
            @Valid @RequestBody AccountRequest request) {
        AccountResponse account = accountService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật tài khoản thành công", account));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa mềm tài khoản")
    public ResponseEntity<ApiResponse<Void>> deleteAccount(@PathVariable UUID id) {
        accountService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa tài khoản thành công", null));
    }


}
