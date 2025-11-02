package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;
import fpt.edugen_be.service.GradeService;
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
@Tag(name = GradeConstant.SWAGGER_TAG_NAME, description = GradeConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(GradeConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class GradeController {

    private final GradeService gradeService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả khối lớp")
    public ResponseEntity<ApiResponse<List<GradeResponse>>> getAllGrades() {
        List<GradeResponse> grades = gradeService.getAll();
        return ResponseEntity.ok(ApiResponse.<List<GradeResponse>>builder()
                .success(true)
                .message(GradeConstant.MESSAGE_SUCCESS_GET_ALL_GRADES)
                .data(grades)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin khối lớp theo ID")
    public ResponseEntity<ApiResponse<GradeResponse>> getGradeById(@PathVariable Long id) {
        GradeResponse grade = gradeService.getById(id);
        return ResponseEntity.ok(ApiResponse.<GradeResponse>builder()
                .success(true)
                .message(GradeConstant.MESSAGE_SUCCESS_GET_GRADE)
                .data(grade)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới khối lớp")
    public ResponseEntity<ApiResponse<Void>> createGrade(@Valid @RequestBody GradeRequest request) {
        gradeService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Void>builder()
                        .success(true)
                        .message(GradeConstant.MESSAGE_SUCCESS_CREATE_GRADE)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật khối lớp")
    public ResponseEntity<ApiResponse<Void>> updateGrade(@PathVariable Long id,
            @Valid @RequestBody GradeRequest request) {
        gradeService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(GradeConstant.MESSAGE_SUCCESS_UPDATE_GRADE)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm khối lớp")
    public ResponseEntity<ApiResponse<Void>> deleteGrade(@PathVariable Long id) {
        gradeService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(GradeConstant.MESSAGE_SUCCESS_DELETE_GRADE)
                .build());
    }

    @PutMapping(GradeConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục khối lớp đã xóa")
    public ResponseEntity<ApiResponse<Void>> restoreGrade(@PathVariable Long id) {
        gradeService.restore(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(GradeConstant.MESSAGE_SUCCESS_RESTORE_GRADE)
                .build());
    }
}
