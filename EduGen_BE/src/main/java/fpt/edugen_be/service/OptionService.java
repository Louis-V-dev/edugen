package fpt.edugen_be.service;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface OptionService {
    OptionResponse getOptionById(UUID id);
    PageResponse<OptionResponse> getAllOptions(Pageable pageable);
    PageResponse<OptionResponse> searchOptions(String keyword, Pageable pageable);
    OptionResponse createOption(CreationOptionRequest request);
    OptionResponse updateOption(UUID id, UpdationOptionRequest request);
    void deleteOption(UUID id);
    void restoreOption(UUID id);
    List<OptionResponse> getOptionsByQuestionId(UUID questionId);
    OptionResponse addOptionToQuestion(UUID questionId, UUID optionId, Integer orderIndex);
    void removeOptionFromQuestion(UUID questionId, UUID optionId);
}

