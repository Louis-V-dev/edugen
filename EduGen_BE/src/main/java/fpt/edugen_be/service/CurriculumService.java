package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.CurriculumRequest;
import fpt.edugen_be.dto.response.CurriculumResponse;

import java.util.List;

public interface CurriculumService {
    List<CurriculumResponse> getAll();
    
    List<CurriculumResponse> getByGradeId(Long gradeId);
    
    CurriculumResponse getById(Long id);
    
    CurriculumResponse create(CurriculumRequest request);
    
    CurriculumResponse update(Long id, CurriculumRequest request);
    
    void delete(Long id);
    
    CurriculumResponse restore(Long id);
}


