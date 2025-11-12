package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.LevelRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.entity.Level;

import java.util.List;

public interface LevelService {
    List<LevelResponse> getAll();
    LevelResponse getById(Long id);
    LevelResponse create(LevelRequest request);
    LevelResponse update(Long id, LevelRequest request);
    void delete(Long id);
    LevelResponse restore(Long id);
    Level findLevelByName(String name);
}

