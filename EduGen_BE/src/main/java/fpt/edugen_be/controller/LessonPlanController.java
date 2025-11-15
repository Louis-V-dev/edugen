package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.LessonPlanConstant;
import fpt.edugen_be.dto.request.LessonPlanRequest;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.dto.response.PaginatedResponse;
import fpt.edugen_be.service.LessonPlanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = LessonPlanConstant.SWAGGER_TAG_NAME, description = LessonPlanConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(LessonPlanConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class LessonPlanController {

    private final LessonPlanService lessonPlanService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tìm kiếm và phân trang giáo án")
    public ResponseEntity<ApiResponse<PaginatedResponse<LessonPlanResponse>>> getLessonPlans(
            @RequestParam(name = "page", defaultValue = LessonPlanConstant.DEFAULT_PAGE) int page,
            @RequestParam(name = "limit", defaultValue = LessonPlanConstant.DEFAULT_LIMIT) int limit,
            @RequestParam(name = "grade", required = false) String grade,
            @RequestParam(name = "status", required = false) String status) {

        PaginatedResponse<LessonPlanResponse> response = lessonPlanService.search(page, limit, grade, status);
        return ResponseEntity
                .ok(ApiResponse.success(LessonPlanConstant.MESSAGE_SUCCESS_GET_ALL_LESSON_PLANS, response));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chi tiết giáo án theo ID")
    public ResponseEntity<ApiResponse<LessonPlanResponse>> getLessonPlan(@PathVariable Long id) {
        LessonPlanResponse response = lessonPlanService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(LessonPlanConstant.MESSAGE_SUCCESS_GET_LESSON_PLAN, response));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới giáo án")
    public ResponseEntity<ApiResponse<LessonPlanResponse>> createLessonPlan(
            @Valid @RequestBody LessonPlanRequest request) {
        LessonPlanResponse response = lessonPlanService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(LessonPlanConstant.MESSAGE_SUCCESS_CREATE_LESSON_PLAN, response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật giáo án")
    public ResponseEntity<ApiResponse<LessonPlanResponse>> updateLessonPlan(
            @PathVariable Long id,
            @Valid @RequestBody LessonPlanRequest request) {
        LessonPlanResponse response = lessonPlanService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success(LessonPlanConstant.MESSAGE_SUCCESS_UPDATE_LESSON_PLAN, response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm giáo án")
    public ResponseEntity<ApiResponse<Void>> deleteLessonPlan(@PathVariable Long id) {
        lessonPlanService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(LessonPlanConstant.MESSAGE_SUCCESS_DELETE_LESSON_PLAN, null));
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục giáo án đã xóa")
    public ResponseEntity<ApiResponse<LessonPlanResponse>> restoreLessonPlan(@PathVariable Long id) {
        LessonPlanResponse response = lessonPlanService.restore(id);
        return ResponseEntity.ok(ApiResponse.success(LessonPlanConstant.MESSAGE_SUCCESS_RESTORE_LESSON_PLAN, response));
    }

    @GetMapping("/{id}/export/pdf")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xuất giáo án ra file PDF")
    @org.springframework.web.bind.annotation.CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5000"})
    public ResponseEntity<Resource> exportLessonPlanToPdf(@PathVariable Long id) {
        byte[] pdfBytes = lessonPlanService.exportToPdf(id);
        ByteArrayResource resource = new ByteArrayResource(pdfBytes);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"giao-an-" + id + ".pdf\"")
                .header(HttpHeaders.CACHE_CONTROL, "no-cache, no-store, must-revalidate")
                .header(HttpHeaders.PRAGMA, "no-cache")
                .header(HttpHeaders.EXPIRES, "0")
                .header(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:3000")
                .header(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, "Content-Disposition, Content-Type, Content-Length")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(pdfBytes.length)
                .body(resource);
    }
}
