package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.entity.Lesson;

import java.util.List;

public interface LessonService {
    List<LessonResponse> getAll(Long gradeId);
    
    LessonResponse getById(Long id);
    
    /**
     * Lấy Lesson entity theo ID (dùng cho internal service calls)
     * Service sẽ tự động throw exception nếu không tìm thấy
     */
    Lesson getLessonEntityById(Long id);
    
    void create(LessonRequest request);
    void update(Long id, LessonRequest request);
    void delete(Long id);
    void restore(Long id);
}

