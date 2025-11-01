package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamQuestionRequest;
import fpt.edugen_be.dto.response.ExamQuestionResponse;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.entity.ExamQuestion;
import fpt.edugen_be.repository.ExamQuestionRepository;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.service.ExamQuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamQuestionServiceImpl implements ExamQuestionService {

    private final ExamQuestionRepository examQuestionRepository;
    private final ExamRepository examRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ExamQuestionResponse> findAll() {
        return examQuestionRepository.findAll().stream()
                .filter(examQuestion -> !examQuestion.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ExamQuestionResponse findById(Long id) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        return toResponse(examQuestion);
    }

    @Override
    public ExamQuestionResponse create(ExamQuestionRequest request) {
        ExamQuestion examQuestion = toEntity(request);
        ExamQuestion savedExamQuestion = examQuestionRepository.save(examQuestion);
        return toResponse(savedExamQuestion);
    }

    @Override
    public ExamQuestionResponse update(Long id, ExamQuestionRequest request) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        updateEntity(request, examQuestion);
        ExamQuestion updatedExamQuestion = examQuestionRepository.save(examQuestion);
        return toResponse(updatedExamQuestion);
    }

    @Override
    public void delete(Long id) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        examQuestion.setIsDeleted(true);
        examQuestionRepository.save(examQuestion);
    }

    @Override
    public ExamQuestionResponse restore(Long id) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        if (!examQuestion.getIsDeleted()) {
            throw new RuntimeException("ExamQuestion is not deleted");
        }
        examQuestion.setIsDeleted(false);
        ExamQuestion restoredExamQuestion = examQuestionRepository.save(examQuestion);
        return toResponse(restoredExamQuestion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamQuestionResponse> findByExamId(Long examId) {
        return examQuestionRepository.findByExamId(examId).stream()
                .filter(examQuestion -> !examQuestion.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Mapping methods
    private ExamQuestion toEntity(ExamQuestionRequest request) {
        Exam exam = examRepository.findById(request.getExamId())
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + request.getExamId()));

        return ExamQuestion.builder()
                .exam(exam)
                .questionText(request.getQuestionText())
                .displayOrder(request.getDisplayOrder())
                .points(request.getPoints())
                .build();
    }

    private ExamQuestionResponse toResponse(ExamQuestion examQuestion) {
        return ExamQuestionResponse.builder()
                .id(examQuestion.getId())
                .examId(examQuestion.getExam() != null ? examQuestion.getExam().getId() : null)
                .questionText(examQuestion.getQuestionText())
                .displayOrder(examQuestion.getDisplayOrder())
                .points(examQuestion.getPoints())
                .isDeleted(examQuestion.getIsDeleted())
                .isActive(examQuestion.getIsActive())
                .createdAt(examQuestion.getCreatedAt())
                .updatedAt(examQuestion.getUpdatedAt())
                .createdBy(examQuestion.getCreatedBy())
                .updatedBy(examQuestion.getUpdatedBy())
                .build();
    }

    private void updateEntity(ExamQuestionRequest request, ExamQuestion examQuestion) {
        if (request.getExamId() != null) {
            Exam exam = examRepository.findById(request.getExamId())
                    .orElseThrow(() -> new RuntimeException("Exam not found with id: " + request.getExamId()));
            examQuestion.setExam(exam);
        }
        examQuestion.setQuestionText(request.getQuestionText());
        examQuestion.setDisplayOrder(request.getDisplayOrder());
        examQuestion.setPoints(request.getPoints());
    }
}

