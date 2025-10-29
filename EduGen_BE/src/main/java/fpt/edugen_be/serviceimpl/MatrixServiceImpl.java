package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.service.MatrixService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MatrixServiceImpl implements MatrixService {

    private final MatrixRepository matrixRepository;
    private final GradeRepository gradeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<MatrixResponse> findAll() {
        return matrixRepository.findAll().stream()
                .filter(matrix -> !matrix.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MatrixResponse findById(Long id) {
        Matrix matrix = matrixRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + id));
        return toResponse(matrix);
    }

    @Override
    public MatrixResponse create(MatrixRequest request) {
        Matrix matrix = toEntity(request);
        Matrix savedMatrix = matrixRepository.save(matrix);
        return toResponse(savedMatrix);
    }

    @Override
    public MatrixResponse update(Long id, MatrixRequest request) {
        Matrix matrix = matrixRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + id));
        updateEntity(request, matrix);
        Matrix updatedMatrix = matrixRepository.save(matrix);
        return toResponse(updatedMatrix);
    }

    @Override
    public void delete(Long id) {
        Matrix matrix = matrixRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + id));
        matrix.setIsDeleted(true);
        matrixRepository.save(matrix);
    }

    @Override
    public MatrixResponse restore(Long id) {
        Matrix matrix = matrixRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + id));
        if (!matrix.getIsDeleted()) {
            throw new RuntimeException("Matrix is not deleted");
        }
        matrix.setIsDeleted(false);
        Matrix restoredMatrix = matrixRepository.save(matrix);
        return toResponse(restoredMatrix);
    }

    // Mapping methods
    private Matrix toEntity(MatrixRequest request) {
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + request.getGradeId()));

        return Matrix.builder()
                .grade(grade)
                .name(request.getName())
                .totalQuestions(request.getTotalQuestions())
                .build();
    }

    private MatrixResponse toResponse(Matrix matrix) {
        return MatrixResponse.builder()
                .id(matrix.getId())
                .gradeId(matrix.getGrade() != null ? matrix.getGrade().getId() : null)
                .name(matrix.getName())
                .totalQuestions(matrix.getTotalQuestions())
                .build();
    }

    private void updateEntity(MatrixRequest request, Matrix matrix) {
        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> new RuntimeException("Grade not found with id: " + request.getGradeId()));
            matrix.setGrade(grade);
        }
        matrix.setName(request.getName());
        matrix.setTotalQuestions(request.getTotalQuestions());
    }
}
