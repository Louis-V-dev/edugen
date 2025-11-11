package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.SkillRequest;
import fpt.edugen_be.dto.response.SkillResponse;

import java.util.List;

public interface SkillService {
    List<SkillResponse> getAll();
    
    SkillResponse getById(Long id);
    
    SkillResponse create(SkillRequest request);
    
    SkillResponse update(Long id, SkillRequest request);
    
    void delete(Long id);
    
    SkillResponse restore(Long id);
}


