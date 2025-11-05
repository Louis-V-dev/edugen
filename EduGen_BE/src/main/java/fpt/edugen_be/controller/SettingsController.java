package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.SettingsConstant;
import fpt.edugen_be.dto.request.SettingsRequestDTO;
import fpt.edugen_be.dto.response.SettingsResponseDTO;
import fpt.edugen_be.service.SettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@Tag(name = SettingsConstant.SWAGGER_TAG_NAME, description = SettingsConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(SettingsConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class SettingsController {

    private final SettingsService settingsService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả settings")
    public ResponseEntity<ApiResponse<List<SettingsResponseDTO>>> getAllSettings() {
        List<SettingsResponseDTO> settings = settingsService.getAll();
        return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_GET_ALL_SETTINGS, settings));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin settings theo ID")
    public ResponseEntity<ApiResponse<SettingsResponseDTO>> getSettingsById(@PathVariable Long id) {
        SettingsResponseDTO settings = settingsService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_GET_SETTINGS, settings));
    }

    @GetMapping("/section/{sectionKey}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin settings theo section key")
    public ResponseEntity<ApiResponse<SettingsResponseDTO>> getSettingsBySectionKey(@PathVariable String sectionKey) {
        Optional<SettingsResponseDTO> settings = settingsService.getBySectionKey(sectionKey);
        if (settings.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_GET_SETTINGS, settings.get()));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.<SettingsResponseDTO>builder()
                            .success(false)
                            .message(SettingsConstant.MESSAGE_FAILED_SETTINGS_NOT_FOUND + ": " + sectionKey)
                            .data(null)
                            .build());
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Tạo mới settings")
    public ResponseEntity<ApiResponse<SettingsResponseDTO>> createSettings(@Valid @RequestBody SettingsRequestDTO request) {
        SettingsResponseDTO settings = settingsService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_CREATE_SETTINGS, settings));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Cập nhật settings theo ID")
    public ResponseEntity<ApiResponse<SettingsResponseDTO>> updateSettings(
            @PathVariable Long id,
            @Valid @RequestBody SettingsRequestDTO request) {
        SettingsResponseDTO settings = settingsService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_UPDATE_SETTINGS, settings));
    }

    @PutMapping("/section/{sectionKey}")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Cập nhật settings theo section key (tạo mới nếu chưa tồn tại)")
    public ResponseEntity<ApiResponse<SettingsResponseDTO>> updateSettingsBySectionKey(
            @PathVariable String sectionKey,
            @Valid @RequestBody SettingsRequestDTO request) {
        SettingsResponseDTO settings = settingsService.updateBySectionKey(sectionKey, request);
        return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_UPDATE_SETTINGS, settings));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Xóa mềm settings")
    public ResponseEntity<ApiResponse<Void>> deleteSettings(@PathVariable Long id) {
        settingsService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_DELETE_SETTINGS, null));
    }

    @PutMapping(SettingsConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Khôi phục settings đã xóa")
    public ResponseEntity<ApiResponse<SettingsResponseDTO>> restoreSettings(@PathVariable Long id) {
        SettingsResponseDTO settings = settingsService.restore(id);
        return ResponseEntity.ok(ApiResponse.success(SettingsConstant.MESSAGE_SUCCESS_RESTORE_SETTINGS, settings));
    }
}

