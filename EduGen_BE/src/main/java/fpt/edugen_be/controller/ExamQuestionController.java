package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.ExamQuestionConstant;
import fpt.edugen_be.dto.request.ExamQuestionRequest;
import fpt.edugen_be.dto.response.ExamQuestionResponse;
import fpt.edugen_be.service.ExamQuestionService;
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
@Tag(name = "Quản lý câu hỏi đề thi", description = "API để quản lý câu hỏi trong đề thi")
@RequestMapping(ExamQuestionConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class ExamQuestionController {

    private final ExamQuestionService examQuestionService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả câu hỏi đề thi")
    public ResponseEntity<List<ExamQuestionResponse>> getAllExamQuestions() {
        return ResponseEntity.ok(examQuestionService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy thông tin câu hỏi đề thi theo ID")
    public ResponseEntity<ExamQuestionResponse> getExamQuestionById(@PathVariable Long id) {
        return ResponseEntity.ok(examQuestionService.findById(id));
    }

    @GetMapping("/exam/{examId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy danh sách câu hỏi theo đề thi")
    public ResponseEntity<ApiResponse<List<ExamQuestionResponse>>> getExamQuestionsByExamId(@PathVariable Long examId) {
        List<ExamQuestionResponse> examQuestions = examQuestionService.findByExamId(examId);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách câu hỏi đề thi thành công", examQuestions));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới câu hỏi đề thi")
    public ResponseEntity<ExamQuestionResponse> createExamQuestion(@Valid @RequestBody ExamQuestionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(examQuestionService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật câu hỏi đề thi")
    public ResponseEntity<ExamQuestionResponse> updateExamQuestion(@PathVariable Long id, @Valid @RequestBody ExamQuestionRequest request) {
        return ResponseEntity.ok(examQuestionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm câu hỏi đề thi")
    public ResponseEntity<Void> deleteExamQuestion(@PathVariable Long id) {
        examQuestionService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục câu hỏi đề thi đã xóa")
    public ResponseEntity<ExamQuestionResponse> restoreExamQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(examQuestionService.restore(id));
    }
}

