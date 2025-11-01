package fpt.edugen_be.serviceimpl;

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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MatrixDetailServiceImpl implements MatrixDetailService {

    private final MatrixDetailRepository matrixDetailRepository;
    private final MatrixRepository matrixRepository;
    private final LessonRepository lessonRepository;
    private final LevelRepository levelRepository;

    @Override
    @Transactional(readOnly = true)
    public List<MatrixDetailResponse> findAll() {
        return matrixDetailRepository.findAll().stream()
                .filter(matrixDetail -> !matrixDetail.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MatrixDetailResponse findById(Long id) {
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("MatrixDetail not found with id: " + id));
        return toResponse(matrixDetail);
    }

    @Override
    public MatrixDetailResponse create(MatrixDetailRequest request) {
        MatrixDetail matrixDetail = toEntity(request);
        MatrixDetail savedMatrixDetail = matrixDetailRepository.save(matrixDetail);
        return toResponse(savedMatrixDetail);
    }

    @Override
    public MatrixDetailResponse update(Long id, MatrixDetailRequest request) {
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("MatrixDetail not found with id: " + id));
        updateEntity(request, matrixDetail);
        MatrixDetail updatedMatrixDetail = matrixDetailRepository.save(matrixDetail);
        return toResponse(updatedMatrixDetail);
    }

    @Override
    public void delete(Long id) {
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("MatrixDetail not found with id: " + id));
        matrixDetail.setIsDeleted(true);
        matrixDetailRepository.save(matrixDetail);
    }

    @Override
    public MatrixDetailResponse restore(Long id) {
        MatrixDetail matrixDetail = matrixDetailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("MatrixDetail not found with id: " + id));
        if (!matrixDetail.getIsDeleted()) {
            throw new RuntimeException("MatrixDetail is not deleted");
        }
        matrixDetail.setIsDeleted(false);
        MatrixDetail restoredMatrixDetail = matrixDetailRepository.save(matrixDetail);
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
