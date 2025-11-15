package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.StudentAnswerConstant;
import fpt.edugen_be.dto.request.StudentAnswerRequest;
import fpt.edugen_be.dto.response.StudentAnswerResponse;
import fpt.edugen_be.service.StudentAnswerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import fpt.edugen_be.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Student Answer", description = "API quản lý câu trả lời của học sinh")
@RequestMapping(StudentAnswerConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class StudentAnswerController {

    private final StudentAnswerService studentAnswerService;

    /**
     * Lưu hoặc cập nhật câu trả lời của học sinh
     * POST /api/student-answers
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lưu hoặc cập nhật câu trả lời của học sinh")
    public ResponseEntity<ApiResponse<StudentAnswerResponse>> saveAnswer(
            @Valid @RequestBody StudentAnswerRequest request,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        StudentAnswerResponse response = studentAnswerService.saveAnswer(request, studentId);
        
        return ResponseEntity.ok(ApiResponse.<StudentAnswerResponse>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_SAVE_ANSWER)
                .data(response)
                .build());
    }

    /**
     * Lấy câu trả lời của học sinh cho một câu hỏi trong một session
     * GET /api/student-answers/question/{questionId}/session/{sessionId}
     */
    @GetMapping("/question/{questionId}/session/{sessionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy câu trả lời của học sinh cho một câu hỏi")
    public ResponseEntity<ApiResponse<StudentAnswerResponse>> getAnswer(
            @PathVariable Long questionId,
            @PathVariable String sessionId,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        StudentAnswerResponse response = studentAnswerService.getAnswer(studentId, questionId, sessionId);
        
        return ResponseEntity.ok(ApiResponse.<StudentAnswerResponse>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_GET_ANSWER)
                .data(response)
                .build());
    }

    /**
     * Lấy câu trả lời của học sinh cho một exam question trong một attempt
     * GET /api/student-answers/exam-question/{examQuestionId}/attempt/{attemptId}
     */
    @GetMapping("/exam-question/{examQuestionId}/attempt/{attemptId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy câu trả lời của học sinh cho một exam question")
    public ResponseEntity<ApiResponse<StudentAnswerResponse>> getAnswerByExamQuestion(
            @PathVariable Long examQuestionId,
            @PathVariable Long attemptId,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        StudentAnswerResponse response = studentAnswerService.getAnswerByExamQuestion(studentId, examQuestionId, attemptId);
        
        return ResponseEntity.ok(ApiResponse.<StudentAnswerResponse>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_GET_ANSWER)
                .data(response)
                .build());
    }

    /**
     * Lấy tất cả câu trả lời của học sinh trong một session
     * GET /api/student-answers/session/{sessionId}
     */
    @GetMapping("/session/{sessionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy tất cả câu trả lời của học sinh trong một session")
    public ResponseEntity<ApiResponse<List<StudentAnswerResponse>>> getAnswersBySession(
            @PathVariable String sessionId,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        List<StudentAnswerResponse> responses = studentAnswerService.getAnswersBySession(studentId, sessionId);
        
        return ResponseEntity.ok(ApiResponse.<List<StudentAnswerResponse>>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_GET_ANSWERS)
                .data(responses)
                .build());
    }

    /**
     * Lấy tất cả câu trả lời của học sinh cho một đề thi
     * GET /api/student-answers/exam/{examId}
     */
    @GetMapping("/exam/{examId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy tất cả câu trả lời của học sinh cho một đề thi")
    public ResponseEntity<ApiResponse<List<StudentAnswerResponse>>> getAnswersByExam(
            @PathVariable Long examId,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        List<StudentAnswerResponse> responses = studentAnswerService.getAnswersByExam(studentId, examId);
        
        return ResponseEntity.ok(ApiResponse.<List<StudentAnswerResponse>>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_GET_ANSWERS)
                .data(responses)
                .build());
    }

    /**
     * Lấy tất cả câu trả lời của học sinh cho một attempt
     * GET /api/student-answers/attempt/{attemptId}
     * - STUDENT: chỉ lấy answers của chính mình
     * - ADMIN/TEACHER: lấy tất cả answers của attempt (để chấm điểm)
     */
    @GetMapping("/attempt/{attemptId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy tất cả câu trả lời của học sinh cho một attempt")
    public ResponseEntity<ApiResponse<List<StudentAnswerResponse>>> getAnswersByAttempt(
            @PathVariable Long attemptId,
            Authentication authentication) {
        
        // Check if user is ADMIN or TEACHER - they can see all answers for grading
        boolean isAdminOrTeacher = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_TEACHER"));
        
        List<StudentAnswerResponse> responses;
        if (isAdminOrTeacher) {
            // For ADMIN/TEACHER: get all answers for this attempt (for grading)
            responses = studentAnswerService.getAnswersByAttemptId(attemptId);
        } else {
            // For STUDENT: only get their own answers
            Long studentId = getCurrentUserId(authentication);
            responses = studentAnswerService.getAnswersByAttempt(studentId, attemptId);
        }
        
        return ResponseEntity.ok(ApiResponse.<List<StudentAnswerResponse>>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_GET_ANSWERS)
                .data(responses)
                .build());
    }

    /**
     * Lấy tất cả câu trả lời của học sinh (có thể filter)
     * GET /api/student-answers?examId={examId}&sessionId={sessionId}
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy tất cả câu trả lời của học sinh (có thể filter)")
    public ResponseEntity<ApiResponse<List<StudentAnswerResponse>>> getAnswers(
            @RequestParam(required = false) Long examId,
            @RequestParam(required = false) String sessionId,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        List<StudentAnswerResponse> responses = studentAnswerService.getAnswers(studentId, examId, sessionId);
        
        return ResponseEntity.ok(ApiResponse.<List<StudentAnswerResponse>>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_GET_ANSWERS)
                .data(responses)
                .build());
    }

    /**
     * Xóa câu trả lời
     * DELETE /api/student-answers/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Xóa câu trả lời")
    public ResponseEntity<ApiResponse<Void>> deleteAnswer(
            @PathVariable Long id,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        studentAnswerService.deleteAnswer(id, studentId);
        
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_DELETE_ANSWER)
                .build());
    }

    /**
     * Xóa tất cả câu trả lời trong một session
     * DELETE /api/student-answers/session/{sessionId}
     */
    @DeleteMapping("/session/{sessionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Xóa tất cả câu trả lời trong một session")
    public ResponseEntity<ApiResponse<Void>> deleteAnswersBySession(
            @PathVariable String sessionId,
            Authentication authentication) {
        
        Long studentId = getCurrentUserId(authentication);
        studentAnswerService.deleteAnswersBySession(studentId, sessionId);
        
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(StudentAnswerConstant.MESSAGE_SUCCESS_DELETE_ANSWER)
                .build());
    }

    /**
     * Cập nhật điểm cho câu trả lời (chỉ dành cho giáo viên/admin chấm điểm)
     * PUT /api/student-answers/{id}/points
     */
    @PutMapping("/{id}/points")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật điểm cho câu trả lời (chỉ giáo viên/admin)")
    public ResponseEntity<ApiResponse<StudentAnswerResponse>> updateAnswerPoints(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Double> request) {
        
        Double pointsEarned = request.get("pointsEarned");
        if (pointsEarned == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.<StudentAnswerResponse>builder()
                            .success(false)
                            .message("pointsEarned là bắt buộc")
                            .build());
        }
        
        StudentAnswerResponse response = studentAnswerService.updateAnswerPoints(id, pointsEarned);
        
        return ResponseEntity.ok(ApiResponse.<StudentAnswerResponse>builder()
                .success(true)
                .message("Cập nhật điểm thành công")
                .data(response)
                .build());
    }

    /**
     * Helper method để lấy user ID từ authentication
     */
    private Long getCurrentUserId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails)) {
            throw new RuntimeException("Không thể xác định người dùng");
        }
        
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return userDetails.getAccount().getId();
    }
}

