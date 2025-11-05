package fpt.edugen_be.controller;

import fpt.edugen_be.constant.AttemptsConstant;
import fpt.edugen_be.dto.request.AttemptsRequest;
import fpt.edugen_be.dto.response.AttemptsResponse;
import fpt.edugen_be.service.AttemptsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Quản lý bài làm", description = "API để quản lý bài làm của học sinh")
@RequestMapping(AttemptsConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class AttemptsController {

    private final AttemptsService attemptsService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả bài làm")
    public ResponseEntity<List<AttemptsResponse>> getAllAttempts() {
        return ResponseEntity.ok(attemptsService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy thông tin bài làm theo ID")
    public ResponseEntity<AttemptsResponse> getAttemptById(@PathVariable Long id) {
        return ResponseEntity.ok(attemptsService.findById(id));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy danh sách bài làm theo người dùng")
    public ResponseEntity<List<AttemptsResponse>> getAttemptsByUserId(@PathVariable UUID userId) {
        return ResponseEntity.ok(attemptsService.findByUserId(userId));
    }

    @GetMapping("/exam/{examId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách bài làm theo đề thi")
    public ResponseEntity<List<AttemptsResponse>> getAttemptsByExamId(@PathVariable Long examId) {
        return ResponseEntity.ok(attemptsService.findByExamId(examId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Tạo mới bài làm")
    public ResponseEntity<AttemptsResponse> createAttempt(@Valid @RequestBody AttemptsRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attemptsService.create(request));
    }

    @PostMapping("/start")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Bắt đầu làm bài")
    public ResponseEntity<AttemptsResponse> startAttempt(
            @RequestParam UUID userId,
            @RequestParam Long examId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attemptsService.startAttempt(userId, examId));
    }

    @PutMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Hoàn thành bài làm")
    public ResponseEntity<AttemptsResponse> completeAttempt(
            @PathVariable Long id,
            @RequestParam(required = false) Double score) {
        return ResponseEntity.ok(attemptsService.completeAttempt(id, score));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Cập nhật bài làm")
    public ResponseEntity<AttemptsResponse> updateAttempt(@PathVariable Long id, @Valid @RequestBody AttemptsRequest request) {
        return ResponseEntity.ok(attemptsService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm bài làm")
    public ResponseEntity<Void> deleteAttempt(@PathVariable Long id) {
        attemptsService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục bài làm đã xóa")
    public ResponseEntity<AttemptsResponse> restoreAttempt(@PathVariable Long id) {
        return ResponseEntity.ok(attemptsService.restore(id));
    }
}

