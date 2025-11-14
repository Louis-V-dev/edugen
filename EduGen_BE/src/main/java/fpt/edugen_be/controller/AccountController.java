package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.AccountConstant;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.AccountUpdateRequest;
import fpt.edugen_be.dto.request.ChangePasswordRequest;
import fpt.edugen_be.dto.request.StudentRequest;
import fpt.edugen_be.dto.request.UpdateEmailRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import fpt.edugen_be.service.AccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@Tag(name = AccountConstant.SWAGGER_TAG_NAME, description = AccountConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(AccountConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả tài khoản")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAllAccounts() {
        List<AccountResponse> accounts = accountService.getAll();
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_GET_ALL_ACCOUNTS, accounts));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin tài khoản theo ID")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccountById(@PathVariable Long id) {
        AccountResponse account = accountService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_GET_ACCOUNT, account));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Tạo mới tài khoản", 
               description = "Tạo mới tài khoản với bất kỳ role nào. Quyền truy cập: Admin")
    public ResponseEntity<ApiResponse<Void>> createAccount(@Valid @RequestBody AccountRequest request) {
        accountService.createAccount(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_CREATE_ACCOUNT));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật tài khoản", 
               description = "Cập nhật thông tin tài khoản. Password là optional - chỉ cập nhật nếu được cung cấp. Quyền truy cập: Admin, Teacher")
    public ResponseEntity<ApiResponse<AccountResponse>> updateAccount(
            @PathVariable Long id,
            @Valid @RequestBody AccountUpdateRequest request) {
        AccountResponse account = accountService.updateAccount(id, request);
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_UPDATE_ACCOUNT, account));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm tài khoản", 
               description = "Xóa mềm tài khoản (soft delete). Quyền truy cập: Admin, Teacher")
    public ResponseEntity<ApiResponse<Void>> deleteAccount(@PathVariable Long id) {
        accountService.deleteAccount(id);
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_DELETE_ACCOUNT));
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Khôi phục tài khoản đã xóa", 
               description = "Khôi phục tài khoản đã bị xóa mềm. Quyền truy cập: Admin")
    public ResponseEntity<ApiResponse<AccountResponse>> restoreAccount(@PathVariable Long id) {
        AccountResponse account = accountService.restoreAccount(id);
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_RESTORE_ACCOUNT, account));
    }


    @GetMapping(AccountConstant.TEACHERS_PATH)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy danh sách giáo viên", 
               description = "Lấy danh sách tất cả tài khoản giáo viên. Quyền truy cập: Admin")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAllTeachers() {
        List<AccountResponse> teachers = accountService.findAllTeachers();
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_GET_ALL_TEACHERS, teachers));
    }


    @GetMapping(AccountConstant.STUDENTS_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách học sinh", 
               description = "Lấy danh sách tất cả tài khoản học sinh. Quyền truy cập: Admin, Teacher")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAllStudents() {
        List<AccountResponse> students = accountService.findAllStudents();
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_GET_ALL_STUDENTS, students));
    }

    @PostMapping(AccountConstant.STUDENTS_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo tài khoản học sinh", 
               description = "Tạo mới tài khoản học sinh. Role sẽ tự động được set là STUDENT. Quyền truy cập: Admin, Teacher")
    public ResponseEntity<ApiResponse<Void>> createStudent(@Valid @RequestBody StudentRequest request) {
        accountService.createStudent(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_CREATE_STUDENT));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy thông tin tài khoản hiện tại", 
               description = "Lấy thông tin của user đang đăng nhập. Quyền truy cập: Tất cả user đã đăng nhập")
    public ResponseEntity<ApiResponse<AccountResponse>> getCurrentAccount() {
        AccountResponse account = accountService.getCurrentAccount();
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_GET_ACCOUNT, account));
    }

    @PutMapping("/me/email")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Cập nhật email của tài khoản hiện tại", 
               description = "Cập nhật email của user đang đăng nhập. Quyền truy cập: Tất cả user đã đăng nhập")
    public ResponseEntity<ApiResponse<AccountResponse>> updateCurrentAccountEmail(
            @Valid @RequestBody UpdateEmailRequest request) {
        AccountResponse account = accountService.updateCurrentAccountEmail(request.getEmail());
        return ResponseEntity.ok(ApiResponse.success(AccountConstant.MESSAGE_SUCCESS_UPDATE_ACCOUNT, account));
    }

    @PutMapping("/me/password")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Đổi mật khẩu của tài khoản hiện tại", 
               description = "Đổi mật khẩu của user đang đăng nhập. Yêu cầu mật khẩu hiện tại và mật khẩu mới. Quyền truy cập: Tất cả user đã đăng nhập")
    public ResponseEntity<ApiResponse<Void>> updateCurrentAccountPassword(
            @Valid @RequestBody ChangePasswordRequest request) {
        // Validate new password and confirm password match
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Mật khẩu mới và xác nhận mật khẩu không khớp"));
        }
        
        accountService.updateCurrentAccountPassword(request.getCurrentPassword(), request.getNewPassword());
        return ResponseEntity.ok(ApiResponse.success("Đổi mật khẩu thành công"));
    }

}
