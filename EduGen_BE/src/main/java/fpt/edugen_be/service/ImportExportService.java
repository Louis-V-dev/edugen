//package fpt.edugen_be.service;
//
//import fpt.edugen_be.dto.request.ExamImportRequest;
//import fpt.edugen_be.dto.request.MatrixImportRequest;
//import fpt.edugen_be.dto.response.ExamImportResponse;
//import fpt.edugen_be.dto.response.MatrixImportResponse;
//import org.springframework.core.io.Resource;
//import org.springframework.web.multipart.MultipartFile;
//
///**
// * Unified service for import and export operations for Exams and Matrices
// */
//public interface ImportExportService {
//
//    // ========== Exam Export Methods ==========
//    Resource exportExamToDoc(Long examId);
//    Resource exportExamToScorm(Long examId);
//    Resource exportExamToQti(Long examId);
//    Resource exportExamAnswerKey(Long examId);
//
//    // ========== Exam Import Methods ==========
//    ExamImportResponse importExamFromDoc(MultipartFile file, ExamImportRequest request);
//    ExamImportResponse importExamFromScorm(MultipartFile file, ExamImportRequest request);
//    ExamImportResponse importExamFromQti(MultipartFile file, ExamImportRequest request);
//
//    // ========== Matrix Export Methods ==========
//    Resource exportMatrixToExcel(Long matrixId);
//
//    // ========== Matrix Import Methods ==========
//    MatrixImportResponse importMatrixFromExcel(MultipartFile file, MatrixImportRequest request);
//}
//
