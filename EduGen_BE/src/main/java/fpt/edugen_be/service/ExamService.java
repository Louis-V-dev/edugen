package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.ExamRequest;
import fpt.edugen_be.dto.response.ExamResponse;

import java.util.List;

public interface ExamService {
    List<ExamResponse> findAll();
    ExamResponse findById(Long id);
    ExamResponse create(ExamRequest request);
    ExamResponse update(Long id, ExamRequest request);
    void delete(Long id);
    ExamResponse restore(Long id);
    List<ExamResponse> findByMatrixId(Long matrixId);

    /**
     * Create an exam by assembling questions from matrix details.
     * Distributes points evenly across all questions.
     */
    ExamResponse createFromMatrix(ExamRequest request);
}

