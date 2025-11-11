package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.TopicRequest;
import fpt.edugen_be.dto.response.TopicResponse;

import java.util.List;

public interface TopicService {
    List<TopicResponse> getAll(Long gradeId, Long semesterId);
    
    TopicResponse getById(Long id);
    
    TopicResponse create(TopicRequest request);
    
    TopicResponse update(Long id, TopicRequest request);
    
    void delete(Long id);
    
    void restore(Long id);
}

