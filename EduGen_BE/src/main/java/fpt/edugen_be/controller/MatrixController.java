package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.MatrixConstant;
import fpt.edugen_be.dto.request.MatrixImportRequest;
import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.request.MatrixWithDetailsRequest;
import fpt.edugen_be.dto.response.MatrixImportResponse;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.dto.response.MatrixTableResponse;
import fpt.edugen_be.service.ImportExportService;
import fpt.edugen_be.service.MatrixService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@Tag(name = MatrixConstant.SWAGGER_TAG_NAME, description = MatrixConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(MatrixConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class MatrixController {

    private final MatrixService matrixService;
    private final ImportExportService importExportService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả ma trận đề")
    public ResponseEntity<ApiResponse<List<MatrixResponse>>> getAllMatrices() {
        List<MatrixResponse> matrices = matrixService.getAll();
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
        MatrixResponse matrix = matrixService.getById(id);
        return ResponseEntity.ok(ApiResponse.<MatrixResponse>builder()
                .success(true)
                .message(MatrixConstant.MESSAGE_SUCCESS_GET_MATRIX)
                .data(matrix)
                .build());
    }

    @GetMapping("/{id}/table")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy ma trận đề dạng bảng 2 chiều (đã format sẵn để hiển thị)")
    public ResponseEntity<ApiResponse<MatrixTableResponse>> getMatrixTable(@PathVariable Long id) {
        MatrixTableResponse matrixTable = matrixService.getMatrixTable(id);
        return ResponseEntity.ok(ApiResponse.<MatrixTableResponse>builder()
                .success(true)
                .message("Lấy ma trận dạng bảng thành công")
                .data(matrixTable)
                .build());
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tìm kiếm/lọc ma trận đề (hỗ trợ pagination và sorting)")
    public ResponseEntity<ApiResponse<PageResponse<MatrixResponse>>> searchMatrices(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false) Long gradeId,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size,
            @RequestParam(required = false, defaultValue = "id,asc") String sort) {

        Sort sortObj = Sort.unsorted();
        if (sort != null && !sort.isBlank()) {
            String[] parts = sort.split(",");
            if (parts.length == 2) {
                sortObj = Sort.by(Sort.Direction.fromString(parts[1]), parts[0]);
            } else {
                sortObj = Sort.by(parts[0]);
            }
        }

        Pageable pageable = PageRequest.of(page, size, sortObj);
        PageResponse<MatrixResponse> result = matrixService.search(keyword, gradeId, pageable);
        return ResponseEntity.ok(ApiResponse.<PageResponse<MatrixResponse>>builder()
                .success(true)
                .message("Tìm kiếm ma trận thành công")
                .data(result)
                .build());
    }

    @GetMapping("/creator/{creatorId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách ma trận đề theo ID người tạo")
    public ResponseEntity<ApiResponse<List<MatrixResponse>>> getMatricesByCreatorId(@PathVariable Long creatorId) {
        List<MatrixResponse> matrices = matrixService.getByCreatorId(creatorId);
        return ResponseEntity.ok(ApiResponse.<List<MatrixResponse>>builder()
                .success(true)
                .message("Lấy danh sách ma trận đề theo người tạo thành công")
                .data(matrices)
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

    @PostMapping("/with-details")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới ma trận đề kèm tất cả chi tiết (tạo ma trận 2 chiều trong một lần)")
    public ResponseEntity<ApiResponse<MatrixResponse>> createMatrixWithDetails(
            @Valid @RequestBody MatrixWithDetailsRequest request) {
        MatrixResponse matrix = matrixService.createWithDetails(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<MatrixResponse>builder()
                        .success(true)
                        .message("Tạo ma trận đề kèm chi tiết thành công")
                        .data(matrix)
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

    // Export endpoint
    @GetMapping("/{id}/export/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xuất ma trận đề dạng Excel")
    public ResponseEntity<Resource> exportMatrixToExcel(@PathVariable Long id) {
        Resource resource = importExportService.exportMatrixToExcel(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"matrix_" + id + ".xlsx\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    // Import endpoint
    @PostMapping("/import/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Nhập ma trận đề từ file Excel")
    public ResponseEntity<ApiResponse<MatrixImportResponse>> importMatrixFromExcel(
            @RequestParam("file") MultipartFile file) {
        MatrixImportRequest request = MatrixImportRequest.builder()
                .createMissingEntities(true)
                .build();
        MatrixImportResponse response = importExportService.importMatrixFromExcel(file, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<MatrixImportResponse>builder()
                        .success(true)
                        .message("Nhập ma trận đề thành công")
                        .data(response)
                        .build());
    }
}
