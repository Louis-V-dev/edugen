package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.StudentAnswersRequest;
import fpt.edugen_be.dto.response.StudentAnswersResponse;

import java.util.List;

public interface StudentAnswersService {
    List<StudentAnswersResponse> findAll();
    StudentAnswersResponse findById(Long id);
    StudentAnswersResponse create(StudentAnswersRequest request);
    StudentAnswersResponse update(Long id, StudentAnswersRequest request);
    void delete(Long id);
    StudentAnswersResponse restore(Long id);
    List<StudentAnswersResponse> findByAttemptId(Long attemptId);
    List<StudentAnswersResponse> findByExamQuestionId(Long examQuestionId);
}

