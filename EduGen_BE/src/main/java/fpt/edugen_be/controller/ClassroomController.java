package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.ClassroomConstant;
import fpt.edugen_be.dto.request.ClassroomAddStudentRequest;
import fpt.edugen_be.dto.request.ClassroomCreateRequest;
import fpt.edugen_be.dto.request.ClassroomJoinRequest;
import fpt.edugen_be.dto.request.ClassroomUpdateRequest;
import fpt.edugen_be.dto.response.ClassEnrollmentResponse;
import fpt.edugen_be.dto.response.ClassroomDetailResponse;
import fpt.edugen_be.dto.response.ClassroomResponse;
import fpt.edugen_be.dto.response.ClassroomSummaryResponse;
import fpt.edugen_be.service.ClassroomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
@RestController
@Tag(name = ClassroomConstant.SWAGGER_TAG_NAME, description = ClassroomConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(ClassroomConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class ClassroomController {

    private final ClassroomService classroomService;

    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Tạo lớp học mới")
    public ResponseEntity<ApiResponse<ClassroomResponse>> createClassroom(
            @Valid @RequestBody ClassroomCreateRequest request) {
        ClassroomResponse response = classroomService.createClassroom(request);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_CREATE, response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Cập nhật lớp học")
    public ResponseEntity<ApiResponse<ClassroomResponse>> updateClassroom(
            @PathVariable Long id,
            @Valid @RequestBody ClassroomUpdateRequest request) {
        ClassroomResponse response = classroomService.updateClassroom(id, request);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_UPDATE, response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Xóa mềm lớp học")
    public ResponseEntity<ApiResponse<Void>> deleteClassroom(@PathVariable Long id) {
        classroomService.deleteClassroom(id);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_DELETE));
    }

    @GetMapping(ClassroomConstant.TEACHER_PATH)
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Danh sách lớp học của giáo viên")
    public ResponseEntity<ApiResponse<List<ClassroomResponse>>> getTeacherClassrooms() {
        List<ClassroomResponse> data = classroomService.getTeacherClassrooms();
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET_TEACHER, data));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Chi tiết lớp học")
    public ResponseEntity<ApiResponse<ClassroomDetailResponse>> getClassroomDetail(@PathVariable Long id) {
        ClassroomDetailResponse response = classroomService.getClassroomDetail(id);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET, response));
    }

    @GetMapping("/{id}/enrollments")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Danh sách học sinh trong lớp học")
    public ResponseEntity<ApiResponse<List<ClassEnrollmentResponse>>> getClassroomEnrollments(@PathVariable Long id) {
        List<ClassEnrollmentResponse> data = classroomService.getClassroomEnrollments(id);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET, data));
    }

    @PostMapping(ClassroomConstant.STUDENT_MANAGE_PATH)
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Thêm học sinh vào lớp bằng email")
    public ResponseEntity<ApiResponse<ClassEnrollmentResponse>> addStudentToClass(
            @PathVariable Long id,
            @Valid @RequestBody ClassroomAddStudentRequest request) {
        ClassEnrollmentResponse response = classroomService.addStudentByEmail(id, request);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_ADD_STUDENT, response));
    }

    @DeleteMapping(ClassroomConstant.STUDENT_REMOVE_PATH)
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Operation(summary = "Xóa học sinh khỏi lớp học")
    public ResponseEntity<ApiResponse<Void>> removeStudentFromClass(
            @PathVariable Long id,
            @PathVariable Long studentId) {
        classroomService.removeStudent(id, studentId);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_REMOVE_STUDENT));
    }

    @GetMapping(ClassroomConstant.SEARCH_PATH)
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Tìm kiếm lớp học theo tên")
    public ResponseEntity<ApiResponse<List<ClassroomSummaryResponse>>> searchClassrooms(
            @RequestParam(name = "name", required = false) String keyword) {
        List<ClassroomSummaryResponse> data = classroomService.searchClassrooms(keyword);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET, data));
    }

    @PostMapping(ClassroomConstant.JOIN_PATH)
    @PreAuthorize("hasAnyRole('STUDENT')")
    @Operation(summary = "Học sinh tham gia lớp học bằng mật khẩu")
    public ResponseEntity<ApiResponse<Void>> joinClassroom(
            @PathVariable Long id,
            @Valid @RequestBody ClassroomJoinRequest request) {
        classroomService.joinClassroom(id, request);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_JOIN));
    }

    @GetMapping(ClassroomConstant.STUDENT_PATH)
    @PreAuthorize("hasAnyRole('STUDENT')")
    @Operation(summary = "Danh sách lớp học học sinh đã tham gia")
    public ResponseEntity<ApiResponse<List<ClassroomResponse>>> getStudentClassrooms() {
        List<ClassroomResponse> data = classroomService.getStudentClassrooms();
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET_STUDENT, data));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy danh sách lớp học của học sinh theo ID (chỉ admin)")
    public ResponseEntity<ApiResponse<List<ClassroomResponse>>> getClassroomsByStudentId(@PathVariable Long studentId) {
        List<ClassroomResponse> data = classroomService.getClassroomsByStudentId(studentId);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET_STUDENT, data));
    }

    @GetMapping("/teachers/{teacherId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lấy danh sách lớp học của giáo viên theo ID (chỉ admin)")
    public ResponseEntity<ApiResponse<List<ClassroomResponse>>> getClassroomsByTeacherId(@PathVariable Long teacherId) {
        List<ClassroomResponse> data = classroomService.getClassroomsByTeacherId(teacherId);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET_TEACHER, data));
    }

    @GetMapping("/{id}/enrollments/student")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Danh sách học sinh trong lớp học (cho học sinh)")
    public ResponseEntity<ApiResponse<List<ClassEnrollmentResponse>>> getClassroomEnrollmentsForStudent(@PathVariable Long id) {
        List<ClassEnrollmentResponse> data = classroomService.getClassroomEnrollmentsForStudent(id);
        return ResponseEntity.ok(ApiResponse.success(ClassroomConstant.MESSAGE_SUCCESS_GET, data));
    }
}

