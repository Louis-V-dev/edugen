package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;

import java.util.List;

public interface LessonService {
    List<LessonResponse> getAll(Long gradeId);
    
    LessonResponse getById(Long id);
    void create(LessonRequest request);
    void update(Long id, LessonRequest request);
    void delete(Long id);
    void restore(Long id);
}

