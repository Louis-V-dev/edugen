package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.MatrixConstant;
import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.service.MatrixService;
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
@Tag(name = MatrixConstant.SWAGGER_TAG_NAME, description = MatrixConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(MatrixConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class MatrixController {

    private final MatrixService matrixService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả ma trận đề")
    public ResponseEntity<ApiResponse<List<MatrixResponse>>> getAllMatrices() {
        List<MatrixResponse> matrices = matrixService.findAll();
        return ResponseEntity.ok(ApiResponse.<List<MatrixResponse>>builder()
                .success(true)
                .message(MatrixConstant.MESSAGE_SUCCESS_GET_ALL_MATRICES)
                .data(matrices)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin ma trận đề theo ID")
    public ResponseEntity<ApiResponse<MatrixResponse>> getMatrixById(@PathVariable Long id) {
        MatrixResponse matrix = matrixService.findById(id);
        return ResponseEntity.ok(ApiResponse.<MatrixResponse>builder()
                .success(true)
                .message(MatrixConstant.MESSAGE_SUCCESS_GET_MATRIX)
                .data(matrix)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới ma trận đề")
    public ResponseEntity<ApiResponse<Void>> createMatrix(@Valid @RequestBody MatrixRequest request) {
        matrixService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Void>builder()
                        .success(true)
                        .message(MatrixConstant.MESSAGE_SUCCESS_CREATE_MATRIX)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật ma trận đề")
    public ResponseEntity<ApiResponse<Void>> updateMatrix(@PathVariable Long id,
            @Valid @RequestBody MatrixRequest request) {
        matrixService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(MatrixConstant.MESSAGE_SUCCESS_UPDATE_MATRIX)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm ma trận đề")
    public ResponseEntity<ApiResponse<Void>> deleteMatrix(@PathVariable Long id) {
        matrixService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(MatrixConstant.MESSAGE_SUCCESS_DELETE_MATRIX)
                .build());
    }

    @PutMapping(MatrixConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục ma trận đề đã xóa")
    public ResponseEntity<ApiResponse<Void>> restoreMatrix(@PathVariable Long id) {
        matrixService.restore(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(MatrixConstant.MESSAGE_SUCCESS_RESTORE_MATRIX)
                .build());
    }
}

