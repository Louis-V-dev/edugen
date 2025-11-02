package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.RoleConstant;
import fpt.edugen_be.dto.response.RoleResponse;
import fpt.edugen_be.service.RoleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Quản lý vai trò", description = "API để quản lý thông tin vai trò")
@RequestMapping(RoleConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả vai trò")
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getAllRoles() {
        List<RoleResponse> roles = roleService.findAll();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách vai trò thành công", roles));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin vai trò theo ID")
    public ResponseEntity<ApiResponse<RoleResponse>> getRoleById(@PathVariable Long id) {
        RoleResponse role = roleService.findById(id);
        return ResponseEntity.ok(ApiResponse.success("Lấy thông tin vai trò thành công", role));
    }

    @GetMapping("/names")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tên các vai trò")
    public ResponseEntity<ApiResponse<List<String>>> getAllRoleNames() {
        List<String> roleNames = roleService.getAllRoleNames();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách tên vai trò thành công", roleNames));
    }
}
