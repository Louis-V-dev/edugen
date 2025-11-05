package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.QuestionTypeRequest;
import fpt.edugen_be.dto.response.QuestionTypeResponse;

import java.util.List;

public interface QuestionTypeService {
    List<QuestionTypeResponse> findAll();
    QuestionTypeResponse findById(Long id);
    QuestionTypeResponse create(QuestionTypeRequest request);
    QuestionTypeResponse update(Long id, QuestionTypeRequest request);
    void delete(Long id);
    QuestionTypeResponse restore(Long id);
}

