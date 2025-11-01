package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamRequest;
import fpt.edugen_be.dto.response.ExamResponse;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.service.ExamService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamServiceImpl implements ExamService {

    private final ExamRepository examRepository;
    private final MatrixRepository matrixRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ExamResponse> findAll() {
        return examRepository.findAll().stream()
                .filter(exam -> !exam.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ExamResponse findById(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        return toResponse(exam);
    }

    @Override
    public ExamResponse create(ExamRequest request) {
        Exam exam = toEntity(request);
        Exam savedExam = examRepository.save(exam);
        return toResponse(savedExam);
    }

    @Override
    public ExamResponse update(Long id, ExamRequest request) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        updateEntity(request, exam);
        Exam updatedExam = examRepository.save(exam);
        return toResponse(updatedExam);
    }

    @Override
    public void delete(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        exam.setIsDeleted(true);
        examRepository.save(exam);
    }

    @Override
    public ExamResponse restore(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        if (!exam.getIsDeleted()) {
            throw new RuntimeException("Exam is not deleted");
        }
        exam.setIsDeleted(false);
        Exam restoredExam = examRepository.save(exam);
        return toResponse(restoredExam);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamResponse> findByMatrixId(Long matrixId) {
        return examRepository.findByMatrixId(matrixId).stream()
                .filter(exam -> !exam.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Mapping methods
    private Exam toEntity(ExamRequest request) {
        Matrix matrix = matrixRepository.findById(request.getMatrixId())
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));

        return Exam.builder()
                .matrix(matrix)
                .name(request.getName())
                .description(request.getDescription())
                .durationMinutes(request.getDurationMinutes())
                .totalPoints(request.getTotalPoints())
                .build();
    }

    private ExamResponse toResponse(Exam exam) {
        MatrixResponse matrixResponse = null;
        if (exam.getMatrix() != null) {
            Matrix matrix = exam.getMatrix();
            matrixResponse = MatrixResponse.builder()
                    .id(matrix.getId())
                    .gradeId(matrix.getGrade() != null ? matrix.getGrade().getId() : null)
                    .name(matrix.getName())
                    .totalQuestions(matrix.getTotalQuestions())
                    .build();
        }
        
        return ExamResponse.builder()
                .id(exam.getId())
                .matrix(matrixResponse)
                .name(exam.getName())
                .description(exam.getDescription())
                .durationMinutes(exam.getDurationMinutes())
                .totalPoints(exam.getTotalPoints())
                .isDeleted(exam.getIsDeleted())
                .isActive(exam.getIsActive())
                .createdAt(exam.getCreatedAt())
                .updatedAt(exam.getUpdatedAt())
                .createdBy(exam.getCreatedBy())
                .updatedBy(exam.getUpdatedBy())
                .build();
    }

    private void updateEntity(ExamRequest request, Exam exam) {
        if (request.getMatrixId() != null) {
            Matrix matrix = matrixRepository.findById(request.getMatrixId())
                    .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));
            exam.setMatrix(matrix);
        }
        exam.setName(request.getName());
        exam.setDescription(request.getDescription());
        exam.setDurationMinutes(request.getDurationMinutes());
        exam.setTotalPoints(request.getTotalPoints());
    }
}

