package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.AttemptsRequest;
import fpt.edugen_be.dto.response.AttemptsResponse;

import java.util.List;
import java.util.UUID;

public interface AttemptsService {
    List<AttemptsResponse> findAll();
    AttemptsResponse findById(Long id);
    AttemptsResponse create(AttemptsRequest request);
    AttemptsResponse update(Long id, AttemptsRequest request);
    void delete(Long id);
    AttemptsResponse restore(Long id);
    List<AttemptsResponse> findByUserId(UUID userId);
    List<AttemptsResponse> findByExamId(Long examId);
    AttemptsResponse startAttempt(UUID userId, Long examId);
    AttemptsResponse completeAttempt(Long id, Double score);
}

