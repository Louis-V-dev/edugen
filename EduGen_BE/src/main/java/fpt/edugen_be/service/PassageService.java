package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.passage.PassageRequest;
import fpt.edugen_be.dto.response.PassageResponse;
import fpt.edugen_be.entity.Passage;

import java.util.List;

public interface PassageService {

    List<PassageResponse> getAll(Long skillId);

    PassageResponse getById(Long id);

    PassageResponse create(PassageRequest request);

    PassageResponse update(Long id, PassageRequest request);

    void delete(Long id);

    PassageResponse restore(Long id);

    Passage getPassageEntity(Long id);
}

