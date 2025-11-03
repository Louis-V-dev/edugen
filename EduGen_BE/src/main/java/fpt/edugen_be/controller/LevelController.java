package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.LevelConstant;
import fpt.edugen_be.dto.request.LevelRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.service.LevelService;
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
@Tag(name = LevelConstant.SWAGGER_TAG_NAME, description = LevelConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(LevelConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class LevelController {

    private final LevelService levelService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả mức độ")
    public ResponseEntity<ApiResponse<List<LevelResponse>>> getAllLevels() {
        List<LevelResponse> levels = levelService.findAll();
        return ResponseEntity.ok(ApiResponse.<List<LevelResponse>>builder()
                .success(true)
                .message(LevelConstant.MESSAGE_SUCCESS_GET_ALL_LEVELS)
                .data(levels)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin mức độ theo ID")
    public ResponseEntity<ApiResponse<LevelResponse>> getLevelById(@PathVariable Long id) {
        LevelResponse level = levelService.findById(id);
        return ResponseEntity.ok(ApiResponse.<LevelResponse>builder()
                .success(true)
                .message(LevelConstant.MESSAGE_SUCCESS_GET_LEVEL)
                .data(level)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới mức độ")
    public ResponseEntity<ApiResponse<Void>> createLevel(@Valid @RequestBody LevelRequest request) {
        levelService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Void>builder()
                        .success(true)
                        .message(LevelConstant.MESSAGE_SUCCESS_CREATE_LEVEL)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật mức độ")
    public ResponseEntity<ApiResponse<Void>> updateLevel(@PathVariable Long id,
            @Valid @RequestBody LevelRequest request) {
        levelService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(LevelConstant.MESSAGE_SUCCESS_UPDATE_LEVEL)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm mức độ")
    public ResponseEntity<ApiResponse<Void>> deleteLevel(@PathVariable Long id) {
        levelService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(LevelConstant.MESSAGE_SUCCESS_DELETE_LEVEL)
                .build());
    }

    @PutMapping(LevelConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục mức độ đã xóa")
    public ResponseEntity<ApiResponse<Void>> restoreLevel(@PathVariable Long id) {
        levelService.restore(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(LevelConstant.MESSAGE_SUCCESS_RESTORE_LEVEL)
                .build());
    }
}

