package fpt.edugen_be.service;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OptionService {
    OptionResponse getOptionById(Long id);
    PageResponse<OptionResponse> getAllOptions(Pageable pageable);
    PageResponse<OptionResponse> searchOptions(String keyword, Pageable pageable);
    OptionResponse createOption(CreationOptionRequest request);
    OptionResponse updateOption(Long id, UpdationOptionRequest request);
    void deleteOption(Long id);
    void restoreOption(Long id);
    List<OptionResponse> getOptionsByQuestionId(Long questionId);
    OptionResponse addOptionToQuestion(Long questionId, Long optionId, Integer orderIndex);
    void removeOptionFromQuestion(Long questionId, Long optionId);
}

