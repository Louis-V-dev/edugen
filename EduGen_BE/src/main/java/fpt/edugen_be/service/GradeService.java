package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;

import java.util.List;

public interface GradeService {
    List<GradeResponse> getAll();
    
    GradeResponse getById(Long id);
    void create(GradeRequest request);
    void update(Long id, GradeRequest request);
    void delete(Long id);
    void restore(Long id);
}
