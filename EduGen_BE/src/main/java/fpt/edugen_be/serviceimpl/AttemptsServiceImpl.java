package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.AttemptsRequest;
import fpt.edugen_be.dto.response.AttemptsResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Attempts;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.enums.AttemptStatus;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.AttemptsRepository;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.service.AttemptsService;
import fpt.edugen_be.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AttemptsServiceImpl implements AttemptsService {

    private final AttemptsRepository attemptsRepository;
    private final AccountRepository accountRepository;
    private final ExamRepository examRepository;
    private final WalletService walletService;

    @Override
    @Transactional(readOnly = true)
    public List<AttemptsResponse> findAll() {
        return attemptsRepository.findAll().stream()
                .filter(attempt -> !attempt.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AttemptsResponse findById(Long id) {
        Attempts attempt = attemptsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + id));
        return toResponse(attempt);
    }

    @Override
    public AttemptsResponse create(AttemptsRequest request) {
        Attempts attempt = toEntity(request);
        Attempts savedAttempt = attemptsRepository.save(attempt);
        return toResponse(savedAttempt);
    }

    @Override
    public AttemptsResponse update(Long id, AttemptsRequest request) {
        Attempts attempt = attemptsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + id));
        updateEntity(request, attempt);
        Attempts updatedAttempt = attemptsRepository.save(attempt);
        return toResponse(updatedAttempt);
    }

    @Override
    public void delete(Long id) {
        Attempts attempt = attemptsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + id));
        attempt.setDeleted(true);
        attemptsRepository.save(attempt);
    }

    @Override
    public AttemptsResponse restore(Long id) {
        Attempts attempt = attemptsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + id));
        if (!attempt.isDeleted()) {
            throw new RuntimeException("Attempt is not deleted");
        }
        attempt.setDeleted(false);
        Attempts restoredAttempt = attemptsRepository.save(attempt);
        return toResponse(restoredAttempt);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttemptsResponse> findByUserId(Long userId) {
        return attemptsRepository.findByUserId(userId).stream()
                .filter(attempt -> !attempt.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttemptsResponse> findByExamId(Long examId) {
        return attemptsRepository.findByExamId(examId).stream()
                .filter(attempt -> !attempt.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AttemptsResponse getInProgressAttempt(Long userId, Long examId) {
        java.util.Optional<Attempts> existingAttempt = attemptsRepository
                .findByUserIdAndExamIdAndStatusAndIsDeletedFalse(userId, examId, AttemptStatus.IN_PROGRESS);
        
        if (existingAttempt.isPresent()) {
            return toResponse(existingAttempt.get());
        }
        return null;
    }

    @Override
    public AttemptsResponse startAttempt(Long userId, Long examId) {
        // Check if there's already an IN_PROGRESS attempt
        java.util.Optional<Attempts> existingAttempt = attemptsRepository
                .findByUserIdAndExamIdAndStatusAndIsDeletedFalse(userId, examId, AttemptStatus.IN_PROGRESS);
        
        if (existingAttempt.isPresent()) {
            // Return existing attempt instead of creating a new one
            log.info("Found existing IN_PROGRESS attempt for user {} and exam {}", userId, examId);
            return toResponse(existingAttempt.get());
        }
        
        Account user = accountRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + examId));

        // Kiểm tra thời gian làm bài (nếu không phải alwaysOpen)
        LocalDateTime now = LocalDateTime.now();
        if (exam.getAlwaysOpen() == null || !exam.getAlwaysOpen()) {
            if (exam.getStartTime() != null && now.isBefore(exam.getStartTime())) {
                throw new RuntimeException(
                    String.format("Đề thi chưa mở. Thời gian bắt đầu: %s", 
                        exam.getStartTime().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")))
                );
            }
            if (exam.getEndTime() != null && now.isAfter(exam.getEndTime())) {
                throw new RuntimeException(
                    String.format("Đề thi đã đóng. Thời gian kết thúc: %s", 
                        exam.getEndTime().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")))
                );
            }
        }

        // Kiểm tra số lần làm bài tối đa
        if (exam.getMaxAttempts() != null && exam.getMaxAttempts() > 0) {
            long currentAttemptCount = attemptsRepository.countByUserIdAndExamIdAndIsDeletedFalse(userId, examId);
            if (currentAttemptCount >= exam.getMaxAttempts()) {
                throw new RuntimeException(
                    String.format("Bạn đã đạt số lần làm bài tối đa (%d lần) cho đề thi này.", exam.getMaxAttempts())
                );
            }
        }

        Attempts attempt = Attempts.builder()
                .user(user)
                .exam(exam)
                .startedAt(LocalDateTime.now())
                .status(AttemptStatus.IN_PROGRESS)
                .build();
        attempt.setDeleted(false);
        attempt.setActive(true);

        Attempts savedAttempt = attemptsRepository.save(attempt);
        log.info("Created new attempt for user {} and exam {} with startedAt: {}", userId, examId, savedAttempt.getStartedAt());
        return toResponse(savedAttempt);
    }

    @Override
    public AttemptsResponse completeAttempt(Long id, Double score) {
        Attempts attempt = attemptsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attempt not found with id: " + id));
        
        attempt.setCompletedAt(LocalDateTime.now());
        attempt.setScore(score);
        attempt.setStatus(AttemptStatus.COMPLETED);
        
        Attempts updatedAttempt = attemptsRepository.save(attempt);
        
        // Học sinh không còn tích điểm nữa - wallet chỉ dành cho giáo viên
        
        return toResponse(updatedAttempt);
    }

    // Mapping methods
    private Attempts toEntity(AttemptsRequest request) {
        Account user = accountRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));

        Exam exam = examRepository.findById(request.getExamId())
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + request.getExamId()));

        AttemptStatus status = AttemptStatus.IN_PROGRESS;
        if (request.getStatus() != null) {
            try {
                status = AttemptStatus.valueOf(request.getStatus().toUpperCase());
            } catch (IllegalArgumentException e) {
                status = AttemptStatus.IN_PROGRESS;
            }
        }
        
        return Attempts.builder()
                .user(user)
                .exam(exam)
                .status(status)
                .startedAt(LocalDateTime.now())
                .build();
    }

    private AttemptsResponse toResponse(Attempts attempt) {
        return AttemptsResponse.builder()
                .id(attempt.getId())
                .userId(attempt.getUser() != null ? attempt.getUser().getId() : null)
                .examId(attempt.getExam() != null ? attempt.getExam().getId() : null)
                .startedAt(attempt.getStartedAt())
                .completedAt(attempt.getCompletedAt())
                .score(attempt.getScore())
                .status(attempt.getStatus() != null ? attempt.getStatus().name() : null)
                .isDeleted(attempt.isDeleted())
                .isActive(attempt.isActive())
                .createdAt(attempt.getCreatedAt())
                .updatedAt(attempt.getUpdatedAt())
                .createdBy(attempt.getCreatedBy())
                .updatedBy(attempt.getUpdatedBy())
                .build();
    }

    private void updateEntity(AttemptsRequest request, Attempts attempt) {
        if (request.getUserId() != null) {
            Account user = accountRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));
            attempt.setUser(user);
        }
        if (request.getExamId() != null) {
            Exam exam = examRepository.findById(request.getExamId())
                    .orElseThrow(() -> new RuntimeException("Exam not found with id: " + request.getExamId()));
            attempt.setExam(exam);
        }
        if (request.getStatus() != null) {
            try {
                AttemptStatus status = AttemptStatus.valueOf(request.getStatus().toUpperCase());
                attempt.setStatus(status);
            } catch (IllegalArgumentException e) {
                // Giữ nguyên status hiện tại nếu không hợp lệ
            }
        }
    }
}

