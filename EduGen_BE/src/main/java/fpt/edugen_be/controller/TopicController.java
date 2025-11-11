package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.TopicConstant;
import fpt.edugen_be.dto.request.TopicRequest;
import fpt.edugen_be.dto.response.TopicResponse;
import fpt.edugen_be.service.TopicService;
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
@Tag(name = TopicConstant.SWAGGER_TAG_NAME, description = TopicConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(TopicConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class TopicController {

    private final TopicService topicService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách chủ đề")
    public ResponseEntity<ApiResponse<List<TopicResponse>>> getTopics(
            @RequestParam(name = "gradeId", required = false) Long gradeId,
            @RequestParam(name = "semesterId", required = false) Long semesterId) {
        List<TopicResponse> topics = topicService.getAll(gradeId, semesterId);
        return ResponseEntity.ok(ApiResponse.<List<TopicResponse>>builder()
                .success(true)
                .message(TopicConstant.MESSAGE_SUCCESS_GET_ALL_TOPICS)
                .data(topics)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin chủ đề theo ID")
    public ResponseEntity<ApiResponse<TopicResponse>> getTopicById(@PathVariable Long id) {
        TopicResponse topic = topicService.getById(id);
        return ResponseEntity.ok(ApiResponse.<TopicResponse>builder()
                .success(true)
                .message(TopicConstant.MESSAGE_SUCCESS_GET_TOPIC)
                .data(topic)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới chủ đề")
    public ResponseEntity<ApiResponse<TopicResponse>> createTopic(@Valid @RequestBody TopicRequest request) {
        TopicResponse topic = topicService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<TopicResponse>builder()
                        .success(true)
                        .message(TopicConstant.MESSAGE_SUCCESS_CREATE_TOPIC)
                        .data(topic)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật chủ đề")
    public ResponseEntity<ApiResponse<TopicResponse>> updateTopic(
            @PathVariable Long id, 
            @Valid @RequestBody TopicRequest request) {
        TopicResponse topic = topicService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<TopicResponse>builder()
                .success(true)
                .message(TopicConstant.MESSAGE_SUCCESS_UPDATE_TOPIC)
                .data(topic)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm chủ đề")
    public ResponseEntity<ApiResponse<Void>> deleteTopic(@PathVariable Long id) {
        topicService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(TopicConstant.MESSAGE_SUCCESS_DELETE_TOPIC)
                .build());
    }

    @PutMapping(TopicConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục chủ đề đã xóa")
    public ResponseEntity<ApiResponse<Void>> restoreTopic(@PathVariable Long id) {
        topicService.restore(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(TopicConstant.MESSAGE_SUCCESS_RESTORE_TOPIC)
                .build());
    }
}

