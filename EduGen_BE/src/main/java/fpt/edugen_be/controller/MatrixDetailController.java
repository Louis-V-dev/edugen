package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.MatrixDetailConstant;
import fpt.edugen_be.dto.request.MatrixDetailRequest;
import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.service.MatrixDetailService;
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
@Tag(name = MatrixDetailConstant.SWAGGER_TAG_NAME, description = MatrixDetailConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(MatrixDetailConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class MatrixDetailController {

    private final MatrixDetailService matrixDetailService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả chi tiết ma trận đề")
    public ResponseEntity<ApiResponse<List<MatrixDetailResponse>>> getAllMatrixDetails() {
        List<MatrixDetailResponse> matrixDetails = matrixDetailService.getAll();
        return ResponseEntity.ok(ApiResponse.<List<MatrixDetailResponse>>builder()
                .success(true)
                .message(MatrixDetailConstant.MESSAGE_SUCCESS_GET_ALL_MATRIX_DETAILS)
                .data(matrixDetails)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin chi tiết ma trận đề theo ID")
    public ResponseEntity<ApiResponse<MatrixDetailResponse>> getMatrixDetailById(@PathVariable Long id) {
        MatrixDetailResponse matrixDetail = matrixDetailService.getById(id);
        return ResponseEntity.ok(ApiResponse.<MatrixDetailResponse>builder()
                .success(true)
                .message(MatrixDetailConstant.MESSAGE_SUCCESS_GET_MATRIX_DETAIL)
                .data(matrixDetail)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới chi tiết ma trận đề")
    public ResponseEntity<ApiResponse<MatrixDetailResponse>> createMatrixDetail(@Valid @RequestBody MatrixDetailRequest request) {
        MatrixDetailResponse matrixDetail = matrixDetailService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<MatrixDetailResponse>builder()
                        .success(true)
                        .message(MatrixDetailConstant.MESSAGE_SUCCESS_CREATE_MATRIX_DETAIL)
                        .data(matrixDetail)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật chi tiết ma trận đề")
    public ResponseEntity<ApiResponse<MatrixDetailResponse>> updateMatrixDetail(@PathVariable Long id,
            @Valid @RequestBody MatrixDetailRequest request) {
        MatrixDetailResponse matrixDetail = matrixDetailService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<MatrixDetailResponse>builder()
                .success(true)
                .message(MatrixDetailConstant.MESSAGE_SUCCESS_UPDATE_MATRIX_DETAIL)
                .data(matrixDetail)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm chi tiết ma trận đề")
    public ResponseEntity<ApiResponse<Void>> deleteMatrixDetail(@PathVariable Long id) {
        matrixDetailService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(MatrixDetailConstant.MESSAGE_SUCCESS_DELETE_MATRIX_DETAIL)
                .build());
    }

    @PutMapping(MatrixDetailConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục chi tiết ma trận đề đã xóa")
    public ResponseEntity<ApiResponse<MatrixDetailResponse>> restoreMatrixDetail(@PathVariable Long id) {
        MatrixDetailResponse matrixDetail = matrixDetailService.restore(id);
        return ResponseEntity.ok(ApiResponse.<MatrixDetailResponse>builder()
                .success(true)
                .message(MatrixDetailConstant.MESSAGE_SUCCESS_RESTORE_MATRIX_DETAIL)
                .data(matrixDetail)
                .build());
    }
}

