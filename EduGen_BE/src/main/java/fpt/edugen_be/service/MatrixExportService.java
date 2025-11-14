package fpt.edugen_be.service;

import org.springframework.core.io.Resource;

public interface MatrixExportService {
    Resource exportToExcel(Long matrixId);
}

