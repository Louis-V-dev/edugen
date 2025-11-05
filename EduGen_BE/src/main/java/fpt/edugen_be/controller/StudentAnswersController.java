package fpt.edugen_be.controller;

import fpt.edugen_be.constant.StudentAnswersConstant;
import fpt.edugen_be.dto.request.StudentAnswersRequest;
import fpt.edugen_be.dto.response.StudentAnswersResponse;
import fpt.edugen_be.service.StudentAnswersService;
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
@Tag(name = "Quản lý câu trả lời", description = "API để quản lý câu trả lời của học sinh")
@RequestMapping(StudentAnswersConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class StudentAnswersController {

    private final StudentAnswersService studentAnswersService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả câu trả lời")
    public ResponseEntity<List<StudentAnswersResponse>> getAllStudentAnswers() {
        return ResponseEntity.ok(studentAnswersService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy thông tin câu trả lời theo ID")
    public ResponseEntity<StudentAnswersResponse> getStudentAnswerById(@PathVariable Long id) {
        return ResponseEntity.ok(studentAnswersService.findById(id));
    }

    @GetMapping("/attempt/{attemptId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy danh sách câu trả lời theo lần làm bài")
    public ResponseEntity<List<StudentAnswersResponse>> getAnswersByAttemptId(@PathVariable Long attemptId) {
        return ResponseEntity.ok(studentAnswersService.findByAttemptId(attemptId));
    }

    @GetMapping("/exam-question/{examQuestionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách câu trả lời theo câu hỏi")
    public ResponseEntity<List<StudentAnswersResponse>> getAnswersByExamQuestionId(@PathVariable Long examQuestionId) {
        return ResponseEntity.ok(studentAnswersService.findByExamQuestionId(examQuestionId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Tạo mới câu trả lời")
    public ResponseEntity<StudentAnswersResponse> createStudentAnswer(@Valid @RequestBody StudentAnswersRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentAnswersService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Cập nhật câu trả lời")
    public ResponseEntity<StudentAnswersResponse> updateStudentAnswer(@PathVariable Long id, @Valid @RequestBody StudentAnswersRequest request) {
        return ResponseEntity.ok(studentAnswersService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm câu trả lời")
    public ResponseEntity<Void> deleteStudentAnswer(@PathVariable Long id) {
        studentAnswersService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục câu trả lời đã xóa")
    public ResponseEntity<StudentAnswersResponse> restoreStudentAnswer(@PathVariable Long id) {
        return ResponseEntity.ok(studentAnswersService.restore(id));
    }
}

