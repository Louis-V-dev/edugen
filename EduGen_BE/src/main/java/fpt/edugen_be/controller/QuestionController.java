package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.QuestionConstant;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.question.UpdationQuestionRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.dto.response.QuestionResponse;
import fpt.edugen_be.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(QuestionConstant.API_BASE_PATH)
@RequiredArgsConstructor
@Slf4j
@Validated
public class QuestionController {

    private final QuestionService questionService;

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<QuestionResponse>> getQuestionById(@PathVariable Long id) {
        QuestionResponse question = questionService.getQuestionById(id);
        return ResponseEntity.ok(ApiResponse.<QuestionResponse>builder()
                .success(true)
                .message(QuestionConstant.MESSAGE_SUCCESS_GET_QUESTION)
                .data(question)
                .build());
    }

    @GetMapping("/levels")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<LevelResponse>>> getLevelList() {
        List<LevelResponse> levels = questionService.getLevelList();
        return ResponseEntity.ok(ApiResponse.<List<LevelResponse>>builder()
                .success(true)
                .message("Lấy danh sách cấp độ thành công")
                .data(levels)
                .build());
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<PageResponse<QuestionResponse>>> searchQuestions(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false) Long gradeId,
            @RequestParam(required = false) Long topicId,
            @RequestParam(required = false) Long lessonId,
            @RequestParam(required = false) Long levelId,
            @RequestParam(required = false) String questionType,
            @RequestParam(required = false) String status, // Filter theo status: PENDING_APPROVAL, APPROVED, REJECTED
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        PageResponse<QuestionResponse> questions = questionService
                .searchQuestions(keyword, gradeId, topicId, lessonId, levelId, questionType, status, pageable);
        return ResponseEntity.ok(ApiResponse.<PageResponse<QuestionResponse>>builder()
                .success(true)
                .message("Tìm kiếm câu hỏi thành công")
                .data(questions)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> createQuestion(@Valid @RequestBody CreationQuestionRequest request) {
        questionService.addQuestion(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Void>builder()
                        .success(true)
                        .message(QuestionConstant.MESSAGE_SUCCESS_CREATE_QUESTION)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> updateQuestion(
            @PathVariable Long id,
            @Valid @RequestBody UpdationQuestionRequest request) {
        questionService.updateQuestion(id, request);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(QuestionConstant.MESSAGE_SUCCESS_UPDATE_QUESTION)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(QuestionConstant.MESSAGE_SUCCESS_DELETE_QUESTION)
                .build());
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> restoreQuestion(@PathVariable Long id) {
        questionService.restoreQuestion(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Khôi phục câu hỏi thành công")
                .build());
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> approveQuestion(@PathVariable Long id) {
        questionService.approveQuestion(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Duyệt câu hỏi thành công")
                .build());
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> rejectQuestion(@PathVariable Long id) {
        questionService.rejectQuestion(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Từ chối câu hỏi thành công")
                .build());
    }
}

