package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;

import java.util.List;

public interface GradeService {
    List<GradeResponse> findAll();
    GradeResponse findById(Long id);
    GradeResponse create(GradeRequest request);
    GradeResponse update(Long id, GradeRequest request);
    void delete(Long id);
    GradeResponse restore(Long id);
}
