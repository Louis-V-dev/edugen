package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.MatrixConstant;
import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.repository.specification.MatrixSpecification;
import fpt.edugen_be.service.MatrixService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatrixServiceImpl implements MatrixService {

    private final MatrixRepository matrixRepository;
    private final GradeRepository gradeRepository;

    @Override
    public List<MatrixResponse> getAll() {
        return matrixRepository.findAll().stream()
                .filter(matrix -> !matrix.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public PageResponse<MatrixResponse> getAll(Pageable pageable) {
        Specification<Matrix> spec = Specification.allOf(MatrixSpecification.notDeleted());
        Page<Matrix> page = matrixRepository.findAll(spec, pageable);
        List<MatrixResponse> data = page.getContent().stream().map(this::toResponse).toList();
        return PageResponse.<MatrixResponse>builder()
                .data(data)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    @Override
    public MatrixResponse getById(Long id) {
        log.info(MatrixConstant.LOG_INFO_SHOWING_MATRIX, id);
        Matrix matrix = getMatrixEntityById(id);
        return toResponse(matrix);
    }

    @Override
    public MatrixResponse create(MatrixRequest request) {
        log.info(MatrixConstant.LOG_INFO_CREATING_MATRIX, request.getName());

        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });

        Matrix matrix = Matrix.builder()
                .grade(grade)
                .name(request.getName())
                .totalQuestions(request.getTotalQuestions())
                .build();

        Matrix savedMatrix = matrixRepository.save(matrix);
        log.info(MatrixConstant.LOG_SUCCESS_CREATE_MATRIX, savedMatrix.getId());
        return toResponse(savedMatrix);
    }

    @Override
    public MatrixResponse update(Long id, MatrixRequest request) {
        log.info(MatrixConstant.LOG_INFO_UPDATING_MATRIX, id);

        Matrix matrix = getMatrixEntityById(id);

        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> {
                        log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                        return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                    });
            matrix.setGrade(grade);
        }

        if(request.getName() != null) {
            matrix.setName(request.getName());
        }

        if(request.getTotalQuestions() != null) {
            matrix.setTotalQuestions(request.getTotalQuestions());
        }

        Matrix updatedMatrix = matrixRepository.save(matrix);
        log.info(MatrixConstant.LOG_SUCCESS_UPDATE_MATRIX, id);
        return toResponse(updatedMatrix);
    }

    @Override
    public void delete(Long id) {
        log.info(MatrixConstant.LOG_INFO_DELETING_MATRIX, id);

        Matrix matrix = getMatrixEntityById(id);
        matrix.setDeleted(true);
        matrixRepository.save(matrix);

        log.info(MatrixConstant.LOG_SUCCESS_DELETE_MATRIX, id);
    }

    @Override
    public MatrixResponse restore(Long id) {
        log.info(MatrixConstant.LOG_INFO_RESTORING_MATRIX, id);

        Matrix matrix = getMatrixEntityById(id);
        if (!matrix.isDeleted()) {
            log.warn(MatrixConstant.LOG_FAILED_RESTORE_MATRIX, id);
            throw new IllegalStateException(MatrixConstant.MESSAGE_FAILED_RESTORE_MATRIX);
        }
        matrix.setDeleted(false);
        Matrix restoredMatrix = matrixRepository.save(matrix);

        log.info(MatrixConstant.LOG_SUCCESS_RESTORE_MATRIX, id);
        return toResponse(restoredMatrix);
    }

    @Override
    public PageResponse<MatrixResponse> search(String keyword, Long gradeId, Pageable pageable) {
        Specification<Matrix> spec = Specification.allOf(MatrixSpecification.notDeleted());
        if (keyword != null && !keyword.isBlank()) {
            spec = spec.and(MatrixSpecification.nameLike(keyword));
        }
        if (gradeId != null) {
            spec = spec.and(MatrixSpecification.hasGradeId(gradeId));
        }
        Page<Matrix> page = matrixRepository.findAll(spec, pageable);
        List<MatrixResponse> data = page.getContent().stream().map(this::toResponse).toList();
        return PageResponse.<MatrixResponse>builder()
                .data(data)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    private Matrix getMatrixEntityById(Long id) {
        return matrixRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixConstant.LOG_FAILED_MATRIX_NOT_FOUND, id);
                    return new ResourceNotFoundException(MatrixConstant.MESSAGE_FAILED_MATRIX_NOT_FOUND);
                });
    }

    private MatrixResponse toResponse(Matrix matrix) {
        return MatrixResponse.builder()
                .id(matrix.getId())
                .gradeId(matrix.getGrade() != null ? matrix.getGrade().getGradeId() : null)
                .gradeName(matrix.getGrade() != null ? matrix.getGrade().getGradeName() : null)
                .name(matrix.getName())
                .totalQuestions(matrix.getTotalQuestions())
                .details(null)
                .isDeleted(matrix.isDeleted())
                .isActive(matrix.isActive())
                .createdAt(matrix.getCreatedAt())
                .updatedAt(matrix.getUpdatedAt())
                .build();
    }
}
