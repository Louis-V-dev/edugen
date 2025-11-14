//package fpt.edugen_be.controller;
//
//import fpt.edugen_be.constant.ExamConstant;
//import fpt.edugen_be.dto.request.ExamImportRequest;
//import fpt.edugen_be.dto.request.ExamRequest;
//import fpt.edugen_be.dto.response.ExamImportResponse;
//import fpt.edugen_be.dto.response.ExamResponse;
//import fpt.edugen_be.service.ExamService;
//import fpt.edugen_be.service.ImportExportService;
//import io.swagger.v3.oas.annotations.Operation;
//import io.swagger.v3.oas.annotations.tags.Tag;
//import jakarta.validation.Valid;
//import lombok.RequiredArgsConstructor;
//import org.springframework.core.io.Resource;
//import org.springframework.http.HttpHeaders;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.MediaType;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.web.bind.annotation.*;
//import org.springframework.web.multipart.MultipartFile;
//
//import java.util.List;
//
//@RestController
//@Tag(name = "Quản lý đề thi", description = "API để quản lý đề thi")
//@RequestMapping(ExamConstant.API_BASE_PATH)
//@RequiredArgsConstructor
//public class ExamController {
//
//    private final ExamService examService;
//    private final ImportExportService importExportService;
//
//    @GetMapping
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
//    @Operation(summary = "Lấy danh sách tất cả đề thi")
//    public ResponseEntity<List<ExamResponse>> getAllExams() {
//        return ResponseEntity.ok(examService.findAll());
//    }
//
//    @GetMapping("/{id}")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
//    @Operation(summary = "Lấy thông tin đề thi theo ID")
//    public ResponseEntity<ExamResponse> getExamById(@PathVariable Long id) {
//        return ResponseEntity.ok(examService.findById(id));
//    }
//
//    @GetMapping("/matrix/{matrixId}")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Lấy danh sách đề thi theo ma trận")
//    public ResponseEntity<List<ExamResponse>> getExamsByMatrixId(@PathVariable Long matrixId) {
//        return ResponseEntity.ok(examService.findByMatrixId(matrixId));
//    }
//
//    @PostMapping
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Tạo mới đề thi")
//    public ResponseEntity<ExamResponse> createExam(@Valid @RequestBody ExamRequest request) {
//        return ResponseEntity.status(HttpStatus.CREATED).body(examService.create(request));
//    }
//
//    @PutMapping("/{id}")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Cập nhật đề thi")
//    public ResponseEntity<ExamResponse> updateExam(@PathVariable Long id, @Valid @RequestBody ExamRequest request) {
//        return ResponseEntity.ok(examService.update(id, request));
//    }
//
//    @PostMapping("/from-matrix")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Tạo đề thi từ ma trận (tự động rút câu và phân bổ điểm)")
//    public ResponseEntity<ExamResponse> createExamFromMatrix(@Valid @RequestBody ExamRequest request) {
//        return ResponseEntity.status(HttpStatus.CREATED).body(examService.createFromMatrix(request));
//    }
//
//    @DeleteMapping("/{id}")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Xóa mềm đề thi")
//    public ResponseEntity<Void> deleteExam(@PathVariable Long id) {
//        examService.delete(id);
//        return ResponseEntity.noContent().build();
//    }
//
//    @PutMapping("/{id}/restore")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Khôi phục đề thi đã xóa")
//    public ResponseEntity<ExamResponse> restoreExam(@PathVariable Long id) {
//        return ResponseEntity.ok(examService.restore(id));
//    }
//
//    // Export endpoints
//    @GetMapping("/{id}/export/doc")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Xuất đề thi dạng DOCX")
//    public ResponseEntity<Resource> exportExamToDoc(@PathVariable Long id) {
//        Resource resource = importExportService.exportExamToDoc(id);
//        return ResponseEntity.ok()
//                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"exam_" + id + ".docx\"")
//                .contentType(MediaType.APPLICATION_OCTET_STREAM)
//                .body(resource);
//    }
//
//    @GetMapping("/{id}/export/scorm")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Xuất đề thi dạng SCORM package (ZIP)")
//    public ResponseEntity<Resource> exportExamToScorm(@PathVariable Long id) {
//        Resource resource = importExportService.exportExamToScorm(id);
//        return ResponseEntity.ok()
//                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"exam_" + id + "_scorm.zip\"")
//                .contentType(MediaType.APPLICATION_OCTET_STREAM)
//                .body(resource);
//    }
//
//    @GetMapping("/{id}/export/qti")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Xuất đề thi dạng QTI XML")
//    public ResponseEntity<Resource> exportExamToQti(@PathVariable Long id) {
//        Resource resource = importExportService.exportExamToQti(id);
//        return ResponseEntity.ok()
//                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"exam_" + id + "_qti.xml\"")
//                .contentType(MediaType.APPLICATION_XML)
//                .body(resource);
//    }
//
//    @GetMapping("/{id}/export/answer-key")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Xuất đáp án đề thi dạng DOCX")
//    public ResponseEntity<Resource> exportAnswerKey(@PathVariable Long id) {
//        Resource resource = importExportService.exportExamAnswerKey(id);
//        return ResponseEntity.ok()
//                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"answer_key_" + id + ".docx\"")
//                .contentType(MediaType.APPLICATION_OCTET_STREAM)
//                .body(resource);
//    }
//
//    // Import endpoints
//    @PostMapping("/import/doc")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Nhập đề thi từ file DOCX")
//    public ResponseEntity<ExamImportResponse> importExamFromDoc(
//            @RequestParam("file") MultipartFile file,
//            @RequestParam(required = false) Long matrixId,
//            @RequestParam(required = false) Long gradeId) {
//        ExamImportRequest request = ExamImportRequest.builder()
//                .matrixId(matrixId)
//                .gradeId(gradeId)
//                .createMissingEntities(true)
//                .build();
//        ExamImportResponse response = importExportService.importExamFromDoc(file, request);
//        return ResponseEntity.status(HttpStatus.CREATED).body(response);
//    }
//
//    @PostMapping("/import/scorm")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Nhập đề thi từ file SCORM package (ZIP)")
//    public ResponseEntity<ExamImportResponse> importExamFromScorm(
//            @RequestParam("file") MultipartFile file,
//            @RequestParam(required = false) Long matrixId,
//            @RequestParam(required = false) Long gradeId) {
//        ExamImportRequest request = ExamImportRequest.builder()
//                .matrixId(matrixId)
//                .gradeId(gradeId)
//                .createMissingEntities(true)
//                .build();
//        ExamImportResponse response = importExportService.importExamFromScorm(file, request);
//        return ResponseEntity.status(HttpStatus.CREATED).body(response);
//    }
//
//    @PostMapping("/import/qti")
//    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
//    @Operation(summary = "Nhập đề thi từ file QTI XML")
//    public ResponseEntity<ExamImportResponse> importExamFromQti(
//            @RequestParam("file") MultipartFile file,
//            @RequestParam(required = false) Long matrixId,
//            @RequestParam(required = false) Long gradeId) {
//        ExamImportRequest request = ExamImportRequest.builder()
//                .matrixId(matrixId)
//                .gradeId(gradeId)
//                .createMissingEntities(true)
//                .build();
//        ExamImportResponse response = importExportService.importExamFromQti(file, request);
//        return ResponseEntity.status(HttpStatus.CREATED).body(response);
//    }
//}
//
