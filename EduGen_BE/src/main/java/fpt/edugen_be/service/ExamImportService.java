package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.ExamImportRequest;
import fpt.edugen_be.dto.response.ExamImportResponse;
import org.springframework.web.multipart.MultipartFile;

public interface ExamImportService {
    ExamImportResponse importFromDoc(MultipartFile file, ExamImportRequest request);
    ExamImportResponse importFromScorm(MultipartFile file, ExamImportRequest request);
    ExamImportResponse importFromQti(MultipartFile file, ExamImportRequest request);
}

