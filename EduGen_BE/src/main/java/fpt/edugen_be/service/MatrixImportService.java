package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.MatrixImportRequest;
import fpt.edugen_be.dto.response.MatrixImportResponse;
import org.springframework.web.multipart.MultipartFile;

public interface MatrixImportService {
    MatrixImportResponse importFromExcel(MultipartFile file, MatrixImportRequest request);
}

