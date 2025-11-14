package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;
import fpt.edugen_be.entity.Grade;

import java.util.List;

public interface GradeService {
    List<GradeResponse> getAll();
    
    GradeResponse getById(Long id);
    
    /**
     * Lấy Grade entity theo ID (dùng cho internal service calls)
     * Service sẽ tự động throw exception nếu không tìm thấy
     */
    Grade getGradeEntityById(Long id);
    
    void create(GradeRequest request);
    void update(Long id, GradeRequest request);
    void delete(Long id);
    void restore(Long id);
}
