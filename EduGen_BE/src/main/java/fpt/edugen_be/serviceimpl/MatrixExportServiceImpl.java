package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.service.MatrixExportService;
import fpt.edugen_be.service.MatrixService;
import fpt.edugen_be.util.ExcelGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class MatrixExportServiceImpl implements MatrixExportService {

    private final MatrixRepository matrixRepository;
    private final MatrixService matrixService;
    private final ExcelGenerator excelGenerator;

    @Override
    public org.springframework.core.io.Resource exportToExcel(Long matrixId) {
        matrixRepository.findById(matrixId)
                .orElseThrow(() -> new ResourceNotFoundException("Matrix not found with id: " + matrixId));

        MatrixResponse matrix = matrixService.getById(matrixId);
        return excelGenerator.generateMatrixExcel(matrix);
    }
}

