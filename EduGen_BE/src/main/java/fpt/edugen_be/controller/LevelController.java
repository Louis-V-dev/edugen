package fpt.edugen_be.controller;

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
    public ResponseEntity<List<LevelResponse>> getAllLevels() {
        return ResponseEntity.ok(levelService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin mức độ theo ID")
    public ResponseEntity<LevelResponse> getLevelById(@PathVariable Long id) {
        return ResponseEntity.ok(levelService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới mức độ")
    public ResponseEntity<LevelResponse> createLevel(@Valid @RequestBody LevelRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(levelService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật mức độ")
    public ResponseEntity<LevelResponse> updateLevel(@PathVariable Long id, @Valid @RequestBody LevelRequest request) {
        return ResponseEntity.ok(levelService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm mức độ")
    public ResponseEntity<Void> deleteLevel(@PathVariable Long id) {
        levelService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục mức độ đã xóa")
    public ResponseEntity<LevelResponse> restoreLevel(@PathVariable Long id) {
        return ResponseEntity.ok(levelService.restore(id));
    }
}

