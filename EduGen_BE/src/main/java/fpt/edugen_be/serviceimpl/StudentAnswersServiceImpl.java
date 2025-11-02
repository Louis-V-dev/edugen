package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.StudentAnswersRequest;
import fpt.edugen_be.dto.response.StudentAnswersResponse;
import fpt.edugen_be.entity.Attempts;
import fpt.edugen_be.entity.ExamQuestion;
import fpt.edugen_be.entity.StudentAnswers;
import fpt.edugen_be.repository.AttemptsRepository;
import fpt.edugen_be.repository.ExamQuestionRepository;
import fpt.edugen_be.repository.StudentAnswersRepository;
import fpt.edugen_be.service.StudentAnswersService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class StudentAnswersServiceImpl implements StudentAnswersService {

    private final StudentAnswersRepository studentAnswersRepository;
    private final AttemptsRepository attemptsRepository;
    private final ExamQuestionRepository examQuestionRepository;

    @Override
    @Transactional(readOnly = true)
    public List<StudentAnswersResponse> findAll() {
        return studentAnswersRepository.findAll().stream()
                .filter(answer -> !answer.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public StudentAnswersResponse findById(Long id) {
        StudentAnswers answer = studentAnswersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("StudentAnswer not found with id: " + id));
        return toResponse(answer);
    }

    @Override
    public StudentAnswersResponse create(StudentAnswersRequest request) {
        StudentAnswers answer = toEntity(request);
        StudentAnswers savedAnswer = studentAnswersRepository.save(answer);
        return toResponse(savedAnswer);
    }

    @Override
    public StudentAnswersResponse update(Long id, StudentAnswersRequest request) {
        StudentAnswers answer = studentAnswersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("StudentAnswer not found with id: " + id));
        updateEntity(request, answer);
        StudentAnswers updatedAnswer = studentAnswersRepository.save(answer);
        return toResponse(updatedAnswer);
    }

    @Override
    public void delete(Long id) {
        StudentAnswers answer = studentAnswersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("StudentAnswer not found with id: " + id));
        answer.setIsDeleted(true);
        studentAnswersRepository.save(answer);
    }

    @Override
    public StudentAnswersResponse restore(Long id) {
        StudentAnswers answer = studentAnswersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("StudentAnswer not found with id: " + id));
        if (!answer.getIsDeleted()) {
            throw new RuntimeException("StudentAnswer is not deleted");
        }
        answer.setIsDeleted(false);
        StudentAnswers restoredAnswer = studentAnswersRepository.save(answer);
        return toResponse(restoredAnswer);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentAnswersResponse> findByAttemptId(Long attemptId) {
        return studentAnswersRepository.findByAttemptId(attemptId).stream()
                .filter(answer -> !answer.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentAnswersResponse> findByExamQuestionId(Long examQuestionId) {
        return studentAnswersRepository.findByExamQuestionId(examQuestionId).stream()
                .filter(answer -> !answer.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Mapping methods
    private StudentAnswers toEntity(StudentAnswersRequest request) {
        Attempts attempt = attemptsRepository.findById(request.getAttemptId())
                .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + request.getAttemptId()));

        ExamQuestion examQuestion = examQuestionRepository.findById(request.getExamQuestionId())
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + request.getExamQuestionId()));

        return StudentAnswers.builder()
                .attempt(attempt)
                .examQuestion(examQuestion)
                .answerText(request.getAnswerText())
                .isCorrect(request.getIsCorrect())
                .pointsEarned(request.getPointsEarned())
                .build();
    }

    private StudentAnswersResponse toResponse(StudentAnswers answer) {
        return StudentAnswersResponse.builder()
                .id(answer.getId())
                .attemptId(answer.getAttempt() != null ? answer.getAttempt().getId() : null)
                .examQuestionId(answer.getExamQuestion() != null ? answer.getExamQuestion().getId() : null)
                .answerText(answer.getAnswerText())
                .isCorrect(answer.getIsCorrect())
                .pointsEarned(answer.getPointsEarned())
                .isDeleted(answer.getIsDeleted())
                .isActive(answer.getIsActive())
                .createdAt(answer.getCreatedAt())
                .updatedAt(answer.getUpdatedAt())
                .createdBy(answer.getCreatedBy())
                .updatedBy(answer.getUpdatedBy())
                .build();
    }

    private void updateEntity(StudentAnswersRequest request, StudentAnswers answer) {
        if (request.getAttemptId() != null) {
            Attempts attempt = attemptsRepository.findById(request.getAttemptId())
                    .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + request.getAttemptId()));
            answer.setAttempt(attempt);
        }
        if (request.getExamQuestionId() != null) {
            ExamQuestion examQuestion = examQuestionRepository.findById(request.getExamQuestionId())
                    .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + request.getExamQuestionId()));
            answer.setExamQuestion(examQuestion);
        }
        answer.setAnswerText(request.getAnswerText());
        answer.setIsCorrect(request.getIsCorrect());
        answer.setPointsEarned(request.getPointsEarned());
    }
}

