package fpt.edugen_be.controller;

import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;
import fpt.edugen_be.service.GradeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Quản lý khối lớp", description = "API để quản lý khối lớp")
@RequestMapping("/api/grades")
@RequiredArgsConstructor
public class GradeController {

    private final GradeService gradeService;

    @GetMapping
    @Operation(summary = "Lấy danh sách tất cả khối lớp")
    public ResponseEntity<List<GradeResponse>> getAllGrades() {
        return ResponseEntity.ok(gradeService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin khối lớp theo ID")
    public ResponseEntity<GradeResponse> getGradeById(@PathVariable Long id) {
        return ResponseEntity.ok(gradeService.findById(id));
    }

    @PostMapping
    @Operation(summary = "Tạo mới khối lớp")
    public ResponseEntity<GradeResponse> createGrade(@Valid @RequestBody GradeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(gradeService.create(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật khối lớp")
    public ResponseEntity<GradeResponse> updateGrade(@PathVariable Long id, @Valid @RequestBody GradeRequest request) {
        return ResponseEntity.ok(gradeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa mềm khối lớp")
    public ResponseEntity<Void> deleteGrade(@PathVariable Long id) {
        gradeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @Operation(summary = "Khôi phục khối lớp đã xóa")
    public ResponseEntity<GradeResponse> restoreGrade(@PathVariable Long id) {
        return ResponseEntity.ok(gradeService.restore(id));
    }
}
