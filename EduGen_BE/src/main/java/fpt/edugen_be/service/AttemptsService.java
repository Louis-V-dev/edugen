package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.AttemptsRequest;
import fpt.edugen_be.dto.response.AttemptsResponse;

import java.util.List;

public interface AttemptsService {
    List<AttemptsResponse> findAll();
    AttemptsResponse findById(Long id);
    AttemptsResponse create(AttemptsRequest request);
    AttemptsResponse update(Long id, AttemptsRequest request);
    void delete(Long id);
    AttemptsResponse restore(Long id);
    List<AttemptsResponse> findByUserId(Long userId);
    List<AttemptsResponse> findByExamId(Long examId);
    AttemptsResponse startAttempt(Long userId, Long examId);
    AttemptsResponse completeAttempt(Long id, Double score);
}

