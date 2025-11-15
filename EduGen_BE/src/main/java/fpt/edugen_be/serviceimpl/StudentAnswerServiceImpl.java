package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.StudentAnswerConstant;
import fpt.edugen_be.dto.request.StudentAnswerRequest;
import fpt.edugen_be.dto.response.StudentAnswerResponse;
import fpt.edugen_be.entity.*;
import fpt.edugen_be.exception.EntityValidationException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.*;
import fpt.edugen_be.service.StudentAnswerService;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
@Slf4j
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class StudentAnswerServiceImpl implements StudentAnswerService {

    StudentAnswerRepository studentAnswerRepository;
    QuestionRepository questionRepository;
    AccountRepository accountRepository;
    ExamRepository examRepository;
    AttemptsRepository attemptsRepository;
    ExamQuestionRepository examQuestionRepository;

    @Override
    @Transactional
    public StudentAnswerResponse saveAnswer(StudentAnswerRequest request, Long studentId) {
        log.info(StudentAnswerConstant.LOG_INFO_SAVING_ANSWER, studentId, 
                request.getQuestionId() != null ? request.getQuestionId() : request.getExamQuestionId());

        // Validate: phải có ít nhất questionId hoặc examQuestionId
        if (request.getQuestionId() == null && request.getExamQuestionId() == null) {
            throw new EntityValidationException("Phải có questionId hoặc examQuestionId");
        }

        // Validate student
        Account student = accountRepository.findById(studentId)
                .orElseThrow(() -> {
                    log.warn(StudentAnswerConstant.MESSAGE_FAILED_STUDENT_NOT_FOUND);
                    return new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_STUDENT_NOT_FOUND);
                });

        // Validate question from question bank (if provided)
        QuestionEntity question = null;
        if (request.getQuestionId() != null) {
            question = questionRepository.findByQuestionIdAndIsDeletedFalse(request.getQuestionId());
            if (question == null) {
                log.warn(StudentAnswerConstant.LOG_FAILED_QUESTION_NOT_FOUND + request.getQuestionId());
                throw new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_QUESTION_NOT_FOUND);
            }
        }

        // Validate exam question (if provided)
        ExamQuestion examQuestion = null;
        if (request.getExamQuestionId() != null) {
            examQuestion = examQuestionRepository.findById(request.getExamQuestionId())
                    .orElseThrow(() -> {
                        log.warn("Không tìm thấy exam question với ID: " + request.getExamQuestionId());
                        return new ResourceNotFoundException("Không tìm thấy câu hỏi đề thi");
                    });
        }

        // Validate exam if provided
        Exam exam = null;
        if (request.getExamId() != null) {
            exam = examRepository.findById(request.getExamId())
                    .orElseThrow(() -> {
                        log.warn(StudentAnswerConstant.MESSAGE_FAILED_EXAM_NOT_FOUND);
                        return new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_EXAM_NOT_FOUND);
                    });
        }

        // Validate attempt if provided
        Attempts attempt = null;
        if (request.getAttemptId() != null) {
            attempt = attemptsRepository.findById(request.getAttemptId())
                    .orElse(null); // Attempt is optional
        }

        // Generate sessionId if not provided but attemptId is provided
        String sessionId = request.getSessionId();
        if (sessionId == null || sessionId.isBlank()) {
            if (attempt != null) {
                sessionId = "attempt-" + attempt.getId();
            } else if (exam != null) {
                sessionId = "exam-" + exam.getId();
            } else {
                sessionId = "session-" + System.currentTimeMillis();
            }
        }

        // Find existing answer
        Optional<StudentAnswer> existingAnswer = Optional.empty();
        if (request.getExamQuestionId() != null && request.getAttemptId() != null) {
            // Tìm theo examQuestion và attempt
            existingAnswer = studentAnswerRepository
                    .findByStudent_IdAndExamQuestionIdAndAttemptIdAndIsDeletedFalse(
                            studentId,
                            request.getExamQuestionId(),
                            request.getAttemptId()
                    );
        } else if (request.getQuestionId() != null && sessionId != null) {
            // Tìm theo question và session
            existingAnswer = studentAnswerRepository
                    .findByStudent_IdAndQuestionQuestionIdAndSessionIdAndIsDeletedFalse(
                            studentId,
                            request.getQuestionId(),
                            sessionId
                    );
        }

        StudentAnswer studentAnswer;
        if (existingAnswer.isPresent()) {
            // Update existing answer
            studentAnswer = existingAnswer.get();
            studentAnswer.setSelectedOptionIds(
                    request.getSelectedOptionIds() != null 
                            ? new ArrayList<>(request.getSelectedOptionIds()) 
                            : new ArrayList<>()
            );
            studentAnswer.setAnswerText(request.getAnswerText());
            studentAnswer.setIsDraft(request.getIsDraft() != null ? request.getIsDraft() : true);
            studentAnswer.setAnsweredAt(LocalDateTime.now());
            if (examQuestion != null) {
                studentAnswer.setExamQuestion(examQuestion);
            }
            if (question != null) {
                studentAnswer.setQuestion(question);
            }
        } else {
            // Create new answer
            studentAnswer = StudentAnswer.builder()
                    .student(student)
                    .question(question)
                    .examQuestion(examQuestion)
                    .exam(exam)
                    .attempt(attempt)
                    .sessionId(sessionId)
                    .selectedOptionIds(
                            request.getSelectedOptionIds() != null 
                                    ? new ArrayList<>(request.getSelectedOptionIds()) 
                                    : new ArrayList<>()
                    )
                    .answerText(request.getAnswerText())
                    .isDraft(request.getIsDraft() != null ? request.getIsDraft() : true)
                    .answeredAt(LocalDateTime.now())
                    .build();
            studentAnswer.setDeleted(false);
            studentAnswer.setActive(true);
        }

        StudentAnswer saved = studentAnswerRepository.save(studentAnswer);
        log.info(StudentAnswerConstant.LOG_SUCCESS_SAVE_ANSWER, saved.getId());

        return toResponse(saved);
    }

    @Override
    public StudentAnswerResponse getAnswer(Long studentId, Long questionId, String sessionId) {
        Optional<StudentAnswer> answer = studentAnswerRepository
                .findByStudent_IdAndQuestionQuestionIdAndSessionIdAndIsDeletedFalse(
                        studentId,
                        questionId,
                        sessionId
                );

        if (answer.isEmpty()) {
            throw new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_ANSWER_NOT_FOUND);
        }

        return toResponse(answer.get());
    }

    @Override
    public StudentAnswerResponse getAnswerByExamQuestion(Long studentId, Long examQuestionId, Long attemptId) {
        Optional<StudentAnswer> answer = studentAnswerRepository
                .findByStudent_IdAndExamQuestionIdAndAttemptIdAndIsDeletedFalse(
                        studentId,
                        examQuestionId,
                        attemptId
                );

        if (answer.isEmpty()) {
            throw new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_ANSWER_NOT_FOUND);
        }

        return toResponse(answer.get());
    }

    @Override
    public List<StudentAnswerResponse> getAnswersBySession(Long studentId, String sessionId) {
        List<StudentAnswer> answers = studentAnswerRepository
                .findByStudent_IdAndSessionIdAndIsDeletedFalse(studentId, sessionId);

        return answers.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StudentAnswerResponse> getAnswersByExam(Long studentId, Long examId) {
        List<StudentAnswer> answers = studentAnswerRepository
                .findByStudent_IdAndExamIdAndIsDeletedFalse(studentId, examId);

        return answers.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StudentAnswerResponse> getAnswersByAttempt(Long studentId, Long attemptId) {
        List<StudentAnswer> answers = studentAnswerRepository
                .findByStudent_IdAndAttemptIdAndIsDeletedFalse(studentId, attemptId);

        return answers.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StudentAnswerResponse> getAnswersByAttemptId(Long attemptId) {
        List<StudentAnswer> answers = studentAnswerRepository
                .findByAttemptIdAndIsDeletedFalse(attemptId);

        return answers.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<StudentAnswerResponse> getAnswers(Long studentId, Long examId, String sessionId) {
        List<StudentAnswer> answers = studentAnswerRepository
                .findByStudent_IdWithFilters(studentId, examId, sessionId);

        return answers.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteAnswer(Long answerId, Long studentId) {
        StudentAnswer answer = studentAnswerRepository.findById(answerId)
                .orElseThrow(() -> {
                    log.warn(StudentAnswerConstant.LOG_FAILED_ANSWER_NOT_FOUND + answerId);
                    return new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_ANSWER_NOT_FOUND);
                });

        // Verify ownership
        if (!answer.getStudent().getId().equals(studentId)) {
            throw new EntityValidationException("Không có quyền xóa câu trả lời này");
        }

        answer.setDeleted(true);
        studentAnswerRepository.save(answer);
    }

    @Override
    @Transactional
    public void deleteAnswersBySession(Long studentId, String sessionId) {
        studentAnswerRepository.deleteByStudentIdAndSessionId(studentId, sessionId);
    }

    @Override
    @Transactional
    public StudentAnswerResponse updateAnswerPoints(Long answerId, Double pointsEarned) {
        StudentAnswer answer = studentAnswerRepository.findById(answerId)
                .orElseThrow(() -> {
                    log.warn(StudentAnswerConstant.LOG_FAILED_ANSWER_NOT_FOUND + answerId);
                    return new ResourceNotFoundException(StudentAnswerConstant.MESSAGE_FAILED_ANSWER_NOT_FOUND);
                });

        // Validate pointsEarned: không được âm
        if (pointsEarned != null && pointsEarned < 0) {
            throw new EntityValidationException("Điểm không thể âm");
        }

        // Update pointsEarned
        answer.setPointsEarned(pointsEarned);
        StudentAnswer saved = studentAnswerRepository.save(answer);
        
        log.info("Updated pointsEarned for answer {}: {}", answerId, pointsEarned);
        return toResponse(saved);
    }

    private StudentAnswerResponse toResponse(StudentAnswer studentAnswer) {
        return StudentAnswerResponse.builder()
                .id(studentAnswer.getId())
                .studentId(studentAnswer.getStudent().getId())
                .questionId(studentAnswer.getQuestion() != null ? studentAnswer.getQuestion().getQuestionId() : null)
                .questionText(studentAnswer.getQuestion() != null ? studentAnswer.getQuestion().getQuestionText() : null)
                .examQuestionId(studentAnswer.getExamQuestion() != null ? studentAnswer.getExamQuestion().getId() : null)
                .examQuestionText(studentAnswer.getExamQuestion() != null ? studentAnswer.getExamQuestion().getQuestionText() : null)
                .examId(studentAnswer.getExam() != null ? studentAnswer.getExam().getId() : null)
                .examName(studentAnswer.getExam() != null ? studentAnswer.getExam().getName() : null)
                .attemptId(studentAnswer.getAttempt() != null ? studentAnswer.getAttempt().getId() : null)
                .sessionId(studentAnswer.getSessionId())
                .selectedOptionIds(
                        studentAnswer.getSelectedOptionIds() != null 
                                ? new ArrayList<>(studentAnswer.getSelectedOptionIds()) 
                                : new ArrayList<>()
                )
                .answerText(studentAnswer.getAnswerText())
                .isDraft(studentAnswer.getIsDraft())
                .answeredAt(studentAnswer.getAnsweredAt())
                .isCorrect(studentAnswer.getIsCorrect())
                .pointsEarned(studentAnswer.getPointsEarned())
                .createdAt(studentAnswer.getCreatedAt())
                .updatedAt(studentAnswer.getUpdatedAt())
                .build();
    }
}

