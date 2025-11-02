package fpt.edugen_be.controller;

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
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Quản lý chi tiết ma trận", description = "API để quản lý chi tiết ma trận")
@RequestMapping(MatrixDetailConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class MatrixDetailController {

    private final MatrixDetailService matrixDetailService;

    @GetMapping
    @Operation(summary = "Lấy danh sách tất cả chi tiết ma trận")
    public ResponseEntity<List<MatrixDetailResponse>> getAllMatrixDetails() {
        return ResponseEntity.ok(matrixDetailService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin chi tiết ma trận theo ID")
    public ResponseEntity<MatrixDetailResponse> getMatrixDetailById(@PathVariable Long id) {
        return ResponseEntity.ok(matrixDetailService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Tạo mới chi tiết ma trận")
    public ResponseEntity<MatrixDetailResponse> createMatrixDetail(@Valid @RequestBody MatrixDetailRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(matrixDetailService.create(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật chi tiết ma trận")
    public ResponseEntity<MatrixDetailResponse> updateMatrixDetail(@PathVariable Long id, @Valid @RequestBody MatrixDetailRequest request) {
        return ResponseEntity.ok(matrixDetailService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa mềm chi tiết ma trận")
    public ResponseEntity<Void> deleteMatrixDetail(@PathVariable Long id) {
        matrixDetailService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @Operation(summary = "Khôi phục chi tiết ma trận đã xóa")
    public ResponseEntity<MatrixDetailResponse> restoreMatrixDetail(@PathVariable Long id) {
        return ResponseEntity.ok(matrixDetailService.restore(id));
    }
}
