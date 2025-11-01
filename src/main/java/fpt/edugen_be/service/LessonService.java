package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;

import java.util.List;

public interface LessonService {
    List<LessonResponse> findAll();
    LessonResponse findById(Long id);
    LessonResponse create(LessonRequest request);
    LessonResponse update(Long id, LessonRequest request);
    void delete(Long id);
    LessonResponse restore(Long id);
}

