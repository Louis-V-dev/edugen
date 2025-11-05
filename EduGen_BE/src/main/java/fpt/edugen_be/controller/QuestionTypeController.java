package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.QuestionTypeConstant;
import fpt.edugen_be.enums.QuestionTypeEnums;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping(QuestionTypeConstant.API_BASE_PATH)
@RequiredArgsConstructor
@Slf4j
public class QuestionTypeController {

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<String>>> getAllQuestionTypes() {
        List<String> questionTypes = Arrays.stream(QuestionTypeEnums.values())
                .map(Enum::name)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.<List<String>>builder()
                .success(true)
                .message("Lấy danh sách loại câu hỏi thành công")
                .data(questionTypes)
                .build());
    }

    @GetMapping("/details")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<QuestionTypeDetail>>> getQuestionTypeDetails() {
        List<QuestionTypeDetail> details = Arrays.stream(QuestionTypeEnums.values())
                .map(type -> QuestionTypeDetail.builder()
                        .name(type.name())
                        .displayName(getDisplayName(type))
                        .description(getDescription(type))
                        .build())
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.<List<QuestionTypeDetail>>builder()
                .success(true)
                .message("Lấy chi tiết loại câu hỏi thành công")
                .data(details)
                .build());
    }

    @GetMapping("/{name}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<QuestionTypeDetail>> getQuestionTypeByName(
            @PathVariable String name) {
        try {
            QuestionTypeEnums type = QuestionTypeEnums.valueOf(name.toUpperCase());
            QuestionTypeDetail detail = QuestionTypeDetail.builder()
                    .name(type.name())
                    .displayName(getDisplayName(type))
                    .description(getDescription(type))
                    .build();
            
            return ResponseEntity.ok(ApiResponse.<QuestionTypeDetail>builder()
                    .success(true)
                    .message("Lấy thông tin loại câu hỏi thành công")
                    .data(detail)
                    .build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.<QuestionTypeDetail>builder()
                            .success(false)
                            .message("Loại câu hỏi không hợp lệ: " + name)
                            .build());
        }
    }

    private String getDisplayName(QuestionTypeEnums type) {
        return switch (type) {
            case MULTIPLE_CHOICE -> "Trắc nghiệm";
            case ESSAY -> "Tự luận";
        };
    }

    private String getDescription(QuestionTypeEnums type) {
        return switch (type) {
            case MULTIPLE_CHOICE -> "Câu hỏi trắc nghiệm với nhiều lựa chọn, chỉ có một hoặc nhiều đáp án đúng";
            case ESSAY -> "Câu hỏi tự luận, học sinh cần viết câu trả lời chi tiết";
        };
    }

    @lombok.Data
    @lombok.Builder
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class QuestionTypeDetail {
        private String name;
        private String displayName;
        private String description;
    }
}

