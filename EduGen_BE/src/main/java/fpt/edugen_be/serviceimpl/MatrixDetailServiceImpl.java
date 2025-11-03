package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.MatrixDetailConstant;
import fpt.edugen_be.dto.request.MatrixDetailRequest;
import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.entity.MatrixDetail;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.repository.MatrixDetailRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.service.MatrixDetailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MatrixDetailServiceImpl implements MatrixDetailService {

    private final MatrixDetailRepository matrixDetailRepository;
    private final MatrixRepository matrixRepository;
    private final LessonRepository lessonRepository;
    private final LevelRepository levelRepository;

    @Override
    public List<MatrixDetailResponse> getAll() {
        return matrixDetailRepository.findAll().stream()
                .filter(matrixDetail -> !matrixDetail.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public MatrixDetailResponse getById(Long id) {
        log.info(MatrixDetailConstant.LOG_INFO_SHOWING_MATRIX_DETAIL, id);
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixDetailConstant.LOG_FAILED_MATRIX_DETAIL_NOT_FOUND, id);
                    return new RuntimeException("MatrixDetail not found with id: " + id);
                });
        return toResponse(matrixDetail);
    }

    @Override
    public MatrixDetailResponse create(MatrixDetailRequest request) {
        log.info(MatrixDetailConstant.LOG_INFO_CREATING_MATRIX_DETAIL, request.getMatrixId());
        MatrixDetail matrixDetail = toEntity(request);
        MatrixDetail savedMatrixDetail = matrixDetailRepository.save(matrixDetail);
        log.info(MatrixDetailConstant.LOG_SUCCESS_CREATE_MATRIX_DETAIL, savedMatrixDetail.getId());
        return toResponse(savedMatrixDetail);
    }

    @Override
    public MatrixDetailResponse update(Long id, MatrixDetailRequest request) {
        log.info(MatrixDetailConstant.LOG_INFO_UPDATING_MATRIX_DETAIL, id);
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixDetailConstant.LOG_FAILED_MATRIX_DETAIL_NOT_FOUND, id);
                    return new RuntimeException("MatrixDetail not found with id: " + id);
                });
        updateEntity(request, matrixDetail);
        MatrixDetail updatedMatrixDetail = matrixDetailRepository.save(matrixDetail);
        log.info(MatrixDetailConstant.LOG_SUCCESS_UPDATE_MATRIX_DETAIL, id);
        return toResponse(updatedMatrixDetail);
    }

    @Override
    public void delete(Long id) {
        log.info(MatrixDetailConstant.LOG_INFO_DELETING_MATRIX_DETAIL, id);
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixDetailConstant.LOG_FAILED_MATRIX_DETAIL_NOT_FOUND, id);
                    return new RuntimeException("MatrixDetail not found with id: " + id);
                });
        matrixDetail.setDeleted(true);
        matrixDetailRepository.save(matrixDetail);
        log.info(MatrixDetailConstant.LOG_SUCCESS_DELETE_MATRIX_DETAIL, id);
    }

    @Override
    public MatrixDetailResponse restore(Long id) {
        log.info(MatrixDetailConstant.LOG_INFO_RESTORING_MATRIX_DETAIL, id);
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixDetailConstant.LOG_FAILED_MATRIX_DETAIL_NOT_FOUND, id);
                    return new RuntimeException("MatrixDetail not found with id: " + id);
                });
        if (!matrixDetail.isDeleted()) {
            log.warn(MatrixDetailConstant.LOG_FAILED_RESTORE_MATRIX_DETAIL, id);
            throw new RuntimeException("MatrixDetail is not deleted");
        }
        matrixDetail.setDeleted(false);
        MatrixDetail restoredMatrixDetail = matrixDetailRepository.save(matrixDetail);
        log.info(MatrixDetailConstant.LOG_SUCCESS_RESTORE_MATRIX_DETAIL, id);
        return toResponse(restoredMatrixDetail);
    }

    // Mapping methods
    private MatrixDetail toEntity(MatrixDetailRequest request) {
        Matrix matrix = matrixRepository.findById(request.getMatrixId())
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));
        Lesson lesson = lessonRepository.findById(request.getLessonId())
                .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + request.getLessonId()));
        Level level = levelRepository.findById(request.getLevelId())
                .orElseThrow(() -> new RuntimeException("Level not found with id: " + request.getLevelId()));

        return MatrixDetail.builder()
                .matrix(matrix)
                .lesson(lesson)
                .level(level)
                .quantity(request.getQuantity())
                .build();
    }

    private MatrixDetailResponse toResponse(MatrixDetail matrixDetail) {
        return MatrixDetailResponse.builder()
                .id(matrixDetail.getId())
                .matrixId(matrixDetail.getMatrix() != null ? matrixDetail.getMatrix().getId() : null)
                .lessonId(matrixDetail.getLesson() != null ? matrixDetail.getLesson().getId() : null)
                .levelId(matrixDetail.getLevel() != null ? matrixDetail.getLevel().getId() : null)
                .quantity(matrixDetail.getQuantity())
                .build();
    }

    private void updateEntity(MatrixDetailRequest request, MatrixDetail matrixDetail) {
        if (request.getMatrixId() != null) {
            Matrix matrix = matrixRepository.findById(request.getMatrixId())
                    .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));
            matrixDetail.setMatrix(matrix);
        }
        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + request.getLessonId()));
            matrixDetail.setLesson(lesson);
        }
        if (request.getLevelId() != null) {
            Level level = levelRepository.findById(request.getLevelId())
                    .orElseThrow(() -> new RuntimeException("Level not found with id: " + request.getLevelId()));
            matrixDetail.setLevel(level);
        }
        matrixDetail.setQuantity(request.getQuantity());
    }
}
