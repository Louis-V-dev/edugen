package fpt.edugen_be.controller;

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
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Quản lý ma trận", description = "API để quản lý ma trận")
@RequestMapping(MatrixConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class MatrixController {

    private final MatrixService matrixService;

    @GetMapping
    @Operation(summary = "Lấy danh sách tất cả ma trận")
    public ResponseEntity<List<MatrixResponse>> getAllMatrices() {
        return ResponseEntity.ok(matrixService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin ma trận theo ID")
    public ResponseEntity<MatrixResponse> getMatrixById(@PathVariable Long id) {
        return ResponseEntity.ok(matrixService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Tạo mới ma trận")
    public ResponseEntity<MatrixResponse> createMatrix(@Valid @RequestBody MatrixRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(matrixService.create(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật ma trận")
    public ResponseEntity<MatrixResponse> updateMatrix(@PathVariable Long id, @Valid @RequestBody MatrixRequest request) {
        return ResponseEntity.ok(matrixService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa mềm ma trận")
    public ResponseEntity<Void> deleteMatrix(@PathVariable Long id) {
        matrixService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @Operation(summary = "Khôi phục ma trận đã xóa")
    public ResponseEntity<MatrixResponse> restoreMatrix(@PathVariable Long id) {
        return ResponseEntity.ok(matrixService.restore(id));
    }
}
