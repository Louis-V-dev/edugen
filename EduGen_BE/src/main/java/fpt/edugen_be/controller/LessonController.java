package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.LessonConstant;
import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.service.LessonService;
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
@Tag(name = LessonConstant.SWAGGER_TAG_NAME, description = LessonConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(LessonConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class LessonController {

    private final LessonService lessonService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách bài học")
    public ResponseEntity<ApiResponse<List<LessonResponse>>> getLessons(@RequestParam(name = "gradeId", required = false) Long gradeId) {
        List<LessonResponse> lessons = lessonService.getAll(gradeId);
        return ResponseEntity.ok(ApiResponse.<List<LessonResponse>>builder()
                .success(true)
                .message(LessonConstant.MESSAGE_SUCCESS_GET_ALL_LESSONS)
                .data(lessons)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin bài học theo ID")
    public ResponseEntity<ApiResponse<LessonResponse>> getLessonById(@PathVariable Long id) {
        LessonResponse lesson = lessonService.getById(id);
        return ResponseEntity.ok(ApiResponse.<LessonResponse>builder()
                .success(true)
                .message(LessonConstant.MESSAGE_SUCCESS_GET_LESSON)
                .data(lesson)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới bài học")
    public ResponseEntity<ApiResponse<Void>> createLesson(@Valid @RequestBody LessonRequest request) {
        lessonService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Void>builder()
                        .success(true)
                        .message(LessonConstant.MESSAGE_SUCCESS_CREATE_LESSON)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật bài học")
    public ResponseEntity<ApiResponse<Void>> updateLesson(@PathVariable Long id, @Valid @RequestBody LessonRequest request) {
        lessonService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(LessonConstant.MESSAGE_SUCCESS_UPDATE_LESSON)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm bài học")
    public ResponseEntity<ApiResponse<Void>> deleteLesson(@PathVariable Long id) {
        lessonService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(LessonConstant.MESSAGE_SUCCESS_DELETE_LESSON)
                .build());
    }

    @PutMapping(LessonConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục bài học đã xóa")
    public ResponseEntity<ApiResponse<Void>> restoreLesson(@PathVariable Long id) {
        lessonService.restore(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(LessonConstant.MESSAGE_SUCCESS_RESTORE_LESSON)
                .build());
    }
}
