package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.PassageConstant;
import fpt.edugen_be.dto.request.passage.PassageRequest;
import fpt.edugen_be.dto.response.PassageResponse;
import fpt.edugen_be.service.PassageService;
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
@Tag(name = PassageConstant.SWAGGER_TAG_NAME, description = PassageConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(PassageConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class PassageController {

    private final PassageService passageService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách đoạn văn (có thể lọc theo skillId)")
    public ResponseEntity<ApiResponse<List<PassageResponse>>> getPassages(
            @RequestParam(value = "skillId", required = false) Long skillId) {
        List<PassageResponse> passages = passageService.getAll(skillId);
        return ResponseEntity.ok(ApiResponse.<List<PassageResponse>>builder()
                .success(true)
                .message(PassageConstant.MESSAGE_SUCCESS_GET_ALL)
                .data(passages)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin đoạn văn theo ID")
    public ResponseEntity<ApiResponse<PassageResponse>> getPassage(@PathVariable Long id) {
        PassageResponse passage = passageService.getById(id);
        return ResponseEntity.ok(ApiResponse.<PassageResponse>builder()
                .success(true)
                .message(PassageConstant.MESSAGE_SUCCESS_GET)
                .data(passage)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo đoạn văn mới")
    public ResponseEntity<ApiResponse<PassageResponse>> createPassage(
            @Valid @RequestBody PassageRequest request) {
        PassageResponse passage = passageService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<PassageResponse>builder()
                        .success(true)
                        .message(PassageConstant.MESSAGE_SUCCESS_CREATE)
                        .data(passage)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật đoạn văn")
    public ResponseEntity<ApiResponse<PassageResponse>> updatePassage(
            @PathVariable Long id,
            @Valid @RequestBody PassageRequest request) {
        PassageResponse passage = passageService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<PassageResponse>builder()
                .success(true)
                .message(PassageConstant.MESSAGE_SUCCESS_UPDATE)
                .data(passage)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm đoạn văn")
    public ResponseEntity<ApiResponse<Void>> deletePassage(@PathVariable Long id) {
        passageService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(PassageConstant.MESSAGE_SUCCESS_DELETE)
                .build());
    }

    @PutMapping(PassageConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục đoạn văn đã xóa")
    public ResponseEntity<ApiResponse<PassageResponse>> restorePassage(@PathVariable Long id) {
        PassageResponse passage = passageService.restore(id);
        return ResponseEntity.ok(ApiResponse.<PassageResponse>builder()
                .success(true)
                .message(PassageConstant.MESSAGE_SUCCESS_RESTORE)
                .data(passage)
                .build());
    }
}

