package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.CurriculumConstant;
import fpt.edugen_be.dto.request.CurriculumRequest;
import fpt.edugen_be.dto.response.CurriculumResponse;
import fpt.edugen_be.service.CurriculumService;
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
@Tag(name = CurriculumConstant.SWAGGER_TAG_NAME, description = CurriculumConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(CurriculumConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class CurriculumController {

    private final CurriculumService curriculumService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả giáo trình")
    public ResponseEntity<ApiResponse<List<CurriculumResponse>>> getAllCurriculums() {
        List<CurriculumResponse> curriculums = curriculumService.getAll();
        return ResponseEntity.ok(ApiResponse.<List<CurriculumResponse>>builder()
                .success(true)
                .message(CurriculumConstant.MESSAGE_SUCCESS_GET_ALL_CURRICULUMS)
                .data(curriculums)
                .build());
    }

    @GetMapping("/by-grade/{gradeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách giáo trình theo khối lớp")
    public ResponseEntity<ApiResponse<List<CurriculumResponse>>> getCurriculumsByGradeId(
            @PathVariable Long gradeId) {
        List<CurriculumResponse> curriculums = curriculumService.getByGradeId(gradeId);
        return ResponseEntity.ok(ApiResponse.<List<CurriculumResponse>>builder()
                .success(true)
                .message(CurriculumConstant.MESSAGE_SUCCESS_GET_ALL_CURRICULUMS)
                .data(curriculums)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin giáo trình theo ID")
    public ResponseEntity<ApiResponse<CurriculumResponse>> getCurriculumById(@PathVariable Long id) {
        CurriculumResponse curriculum = curriculumService.getById(id);
        return ResponseEntity.ok(ApiResponse.<CurriculumResponse>builder()
                .success(true)
                .message(CurriculumConstant.MESSAGE_SUCCESS_GET_CURRICULUM)
                .data(curriculum)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới giáo trình")
    public ResponseEntity<ApiResponse<CurriculumResponse>> createCurriculum(
            @Valid @RequestBody CurriculumRequest request) {
        CurriculumResponse curriculum = curriculumService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<CurriculumResponse>builder()
                        .success(true)
                        .message(CurriculumConstant.MESSAGE_SUCCESS_CREATE_CURRICULUM)
                        .data(curriculum)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật giáo trình")
    public ResponseEntity<ApiResponse<CurriculumResponse>> updateCurriculum(
            @PathVariable Long id,
            @Valid @RequestBody CurriculumRequest request) {
        CurriculumResponse curriculum = curriculumService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<CurriculumResponse>builder()
                .success(true)
                .message(CurriculumConstant.MESSAGE_SUCCESS_UPDATE_CURRICULUM)
                .data(curriculum)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm giáo trình")
    public ResponseEntity<ApiResponse<Void>> deleteCurriculum(@PathVariable Long id) {
        curriculumService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(CurriculumConstant.MESSAGE_SUCCESS_DELETE_CURRICULUM)
                .build());
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục giáo trình đã xóa")
    public ResponseEntity<ApiResponse<CurriculumResponse>> restoreCurriculum(@PathVariable Long id) {
        CurriculumResponse curriculum = curriculumService.restore(id);
        return ResponseEntity.ok(ApiResponse.<CurriculumResponse>builder()
                .success(true)
                .message(CurriculumConstant.MESSAGE_SUCCESS_RESTORE_CURRICULUM)
                .data(curriculum)
                .build());
    }
}


