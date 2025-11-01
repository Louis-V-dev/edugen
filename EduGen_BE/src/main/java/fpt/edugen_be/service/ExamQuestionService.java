package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.ExamQuestionRequest;
import fpt.edugen_be.dto.response.ExamQuestionResponse;

import java.util.List;

public interface ExamQuestionService {
    List<ExamQuestionResponse> findAll();
    ExamQuestionResponse findById(Long id);
    ExamQuestionResponse create(ExamQuestionRequest request);
    ExamQuestionResponse update(Long id, ExamQuestionRequest request);
    void delete(Long id);
    ExamQuestionResponse restore(Long id);
    List<ExamQuestionResponse> findByExamId(Long examId);
}

