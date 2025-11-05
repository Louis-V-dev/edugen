package fpt.edugen_be.controller;

import fpt.edugen_be.dto.request.QuestionTypeRequest;
import fpt.edugen_be.dto.response.QuestionTypeResponse;
import fpt.edugen_be.service.QuestionTypeService;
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
@Tag(name = "Quản lý loại câu hỏi", description = "API để quản lý loại câu hỏi")
@RequestMapping("/api/question-types")
@RequiredArgsConstructor
public class QuestionTypeController {

    private final QuestionTypeService questionTypeService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy danh sách tất cả loại câu hỏi")
    public ResponseEntity<List<QuestionTypeResponse>> getAllQuestionTypes() {
        return ResponseEntity.ok(questionTypeService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy thông tin loại câu hỏi theo ID")
    public ResponseEntity<QuestionTypeResponse> getQuestionTypeById(@PathVariable Long id) {
        return ResponseEntity.ok(questionTypeService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Tạo mới loại câu hỏi")
    public ResponseEntity<QuestionTypeResponse> createQuestionType(@Valid @RequestBody QuestionTypeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(questionTypeService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cập nhật loại câu hỏi")
    public ResponseEntity<QuestionTypeResponse> updateQuestionType(@PathVariable Long id, @Valid @RequestBody QuestionTypeRequest request) {
        return ResponseEntity.ok(questionTypeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Xóa mềm loại câu hỏi")
    public ResponseEntity<Void> deleteQuestionType(@PathVariable Long id) {
        questionTypeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Khôi phục loại câu hỏi đã xóa")
    public ResponseEntity<QuestionTypeResponse> restoreQuestionType(@PathVariable Long id) {
        return ResponseEntity.ok(questionTypeService.restore(id));
    }
}

