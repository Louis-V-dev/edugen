package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.QuestionTypeConstant;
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
@Tag(name = QuestionTypeConstant.SWAGGER_TAG_NAME, description = QuestionTypeConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(QuestionTypeConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class QuestionTypeController {

    private final QuestionTypeService questionTypeService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy danh sách tất cả loại câu hỏi")
    public ResponseEntity<ApiResponse<List<QuestionTypeResponse>>> getAllQuestionTypes() {
        List<QuestionTypeResponse> questionTypes = questionTypeService.getAll();
        return ResponseEntity.ok(ApiResponse.<List<QuestionTypeResponse>>builder()
                .success(true)
                .message(QuestionTypeConstant.MESSAGE_SUCCESS_GET_ALL_QUESTION_TYPES)
                .data(questionTypes)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy thông tin loại câu hỏi theo ID")
    public ResponseEntity<ApiResponse<QuestionTypeResponse>> getQuestionTypeById(@PathVariable Long id) {
        QuestionTypeResponse questionType = questionTypeService.getById(id);
        return ResponseEntity.ok(ApiResponse.<QuestionTypeResponse>builder()
                .success(true)
                .message(QuestionTypeConstant.MESSAGE_SUCCESS_GET_QUESTION_TYPE)
                .data(questionType)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Tạo mới loại câu hỏi")
    public ResponseEntity<ApiResponse<QuestionTypeResponse>> createQuestionType(
            @Valid @RequestBody QuestionTypeRequest request) {
        QuestionTypeResponse questionType = questionTypeService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<QuestionTypeResponse>builder()
                        .success(true)
                        .message(QuestionTypeConstant.MESSAGE_SUCCESS_CREATE_QUESTION_TYPE)
                        .data(questionType)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cập nhật loại câu hỏi")
    public ResponseEntity<ApiResponse<QuestionTypeResponse>> updateQuestionType(@PathVariable Long id,
            @Valid @RequestBody QuestionTypeRequest request) {
        QuestionTypeResponse questionType = questionTypeService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<QuestionTypeResponse>builder()
                .success(true)
                .message(QuestionTypeConstant.MESSAGE_SUCCESS_UPDATE_QUESTION_TYPE)
                .data(questionType)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Xóa mềm loại câu hỏi")
    public ResponseEntity<ApiResponse<Void>> deleteQuestionType(@PathVariable Long id) {
        questionTypeService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(QuestionTypeConstant.MESSAGE_SUCCESS_DELETE_QUESTION_TYPE)
                .build());
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Khôi phục loại câu hỏi đã xóa")
    public ResponseEntity<ApiResponse<QuestionTypeResponse>> restoreQuestionType(@PathVariable Long id) {
        QuestionTypeResponse questionType = questionTypeService.restore(id);
        return ResponseEntity.ok(ApiResponse.<QuestionTypeResponse>builder()
                .success(true)
                .message(QuestionTypeConstant.MESSAGE_SUCCESS_RESTORE_QUESTION_TYPE)
                .data(questionType)
                .build());
    }
}
