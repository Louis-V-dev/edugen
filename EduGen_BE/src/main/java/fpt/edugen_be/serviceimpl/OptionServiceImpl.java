package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import fpt.edugen_be.entity.OptionEntity;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.entity.QuestionOption;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.OptionRepository;
import fpt.edugen_be.repository.QuestionOptionRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.service.OptionService;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
@Slf4j
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Transactional
public class OptionServiceImpl implements OptionService {

    OptionRepository optionRepository;
    QuestionRepository questionRepository;
    QuestionOptionRepository questionOptionRepository;

    @Override
    @Transactional(readOnly = true)
    public OptionResponse getOptionById(UUID id) {
        OptionEntity option = getOption(id);
        return toOptionResponse(option);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OptionResponse> getAllOptions(Pageable pageable) {
        Page<OptionEntity> optionPage = optionRepository.findByIsDeletedFalse(pageable);
        List<OptionResponse> optionResponses = optionPage.getContent().stream()
                .map(this::toOptionResponse)
                .collect(Collectors.toList());

        return PageResponse.<OptionResponse>builder()
                .page(optionPage.getNumber())
                .size(optionPage.getSize())
                .totalPages(optionPage.getTotalPages())
                .totalElements(optionPage.getTotalElements())
                .data(optionResponses)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OptionResponse> searchOptions(String keyword, Pageable pageable) {
        Page<OptionEntity> optionPage = optionRepository
                .findByOptionTextContainingIgnoreCaseAndIsDeletedFalse(keyword, pageable);
        
        List<OptionResponse> optionResponses = optionPage.getContent().stream()
                .map(this::toOptionResponse)
                .collect(Collectors.toList());

        return PageResponse.<OptionResponse>builder()
                .page(optionPage.getNumber())
                .size(optionPage.getSize())
                .totalPages(optionPage.getTotalPages())
                .totalElements(optionPage.getTotalElements())
                .data(optionResponses)
                .build();
    }

    @Override
    public OptionResponse createOption(CreationOptionRequest request) {
        // Tạo OptionEntity và set các field trực tiếp
        OptionEntity option = OptionEntity.builder()
                .optionText(request.getOptionText())
                .explanationOption(request.getExplanationOption())
                .isCorrect(request.getIsCorrect() != null ? request.getIsCorrect() : false)
                .build();
        option.setIsDeleted(false);
        option.setIsActive(true);
        
        OptionEntity savedOption = optionRepository.save(option);
        log.info("Created option with id: {}", savedOption.getOptionId());
        return toOptionResponse(savedOption);
    }

    @Override
    public OptionResponse updateOption(UUID id, UpdationOptionRequest request) {
        OptionEntity option = getOption(id);
        // Set các field trực tiếp từ request
        option.setOptionText(request.getOptionText());
        option.setExplanationOption(request.getExplanationOption());
        option.setIsCorrect(request.getIsCorrect() != null ? request.getIsCorrect() : false);
        
        // Set isDeleted và isActive nếu có
        if (request.getIsDeleted() != null) {
            option.setIsDeleted(request.getIsDeleted());
        }
        if (request.getIsActive() != null) {
            option.setIsActive(request.getIsActive());
        }
        
        OptionEntity updatedOption = optionRepository.save(option);
        log.info("Updated option with id: {}", updatedOption.getOptionId());
        return toOptionResponse(updatedOption);
    }

    @Override
    public void deleteOption(UUID id) {
        OptionEntity option = getOption(id);
        option.setIsDeleted(true);
        optionRepository.save(option);
        log.info("Soft deleted option with id: {}", id);
    }

    @Override
    public void restoreOption(UUID id) {
        OptionEntity option = optionRepository.findByOptionIdAndIsDeletedTrue(id);
        if (option == null) {
            throw new ResourceNotFoundException("Option not found or not deleted: " + id);
        }
        option.setIsDeleted(false);
        optionRepository.save(option);
        log.info("Restored option with id: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OptionResponse> getOptionsByQuestionId(UUID questionId) {
        QuestionEntity question = questionRepository.findByQuestionIdAndIsDeletedFalse(questionId);
        if (question == null) {
            throw new ResourceNotFoundException("Question not found: " + questionId);
        }

        List<QuestionOption> questionOptions = questionOptionRepository.findByQuestionQuestionId(questionId);
        return questionOptions.stream()
                .map(QuestionOption::getOption)
                .filter(opt -> !opt.getIsDeleted())
                .sorted((o1, o2) -> {
                    Integer index1 = o1.getOrderIndex() != null ? o1.getOrderIndex() : 0;
                    Integer index2 = o2.getOrderIndex() != null ? o2.getOrderIndex() : 0;
                    return index1.compareTo(index2);
                })
                .map(this::toOptionResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OptionResponse addOptionToQuestion(UUID questionId, UUID optionId, Integer orderIndex) {
        QuestionEntity question = questionRepository.findByQuestionIdAndIsDeletedFalse(questionId);
        if (question == null) {
            throw new ResourceNotFoundException("Question not found: " + questionId);
        }

        OptionEntity option = getOption(optionId);

        // Kiểm tra xem option đã được thêm vào question chưa
        if (questionOptionRepository.existsByQuestionQuestionIdAndOptionOptionId(questionId, optionId)) {
            throw new IllegalArgumentException("Option already exists in this question");
        }

                    QuestionOption questionOption = QuestionOption.builder()
                            .question(question)
                            .option(option)
                            .orderIndex(orderIndex != null ? orderIndex : 
                                (question.getQuestionOptions() != null ? question.getQuestionOptions().size() : 0))
                            .build();
                    questionOption.setIsDeleted(false);
                    questionOption.setIsActive(true);

        questionOptionRepository.save(questionOption);
        log.info("Added option {} to question {}", optionId, questionId);
        return toOptionResponse(option);
    }

    // Helper method để map OptionEntity sang OptionResponse
    private OptionResponse toOptionResponse(OptionEntity optionEntity) {
        return OptionResponse.builder()
                .optionId(optionEntity.getOptionId())
                .optionText(optionEntity.getOptionText())
                .explanationOption(optionEntity.getExplanationOption())
                .isCorrect(optionEntity.getIsCorrect())
                .orderIndex(optionEntity.getOrderIndex())
                .isDeleted(optionEntity.getIsDeleted())
                .isActive(optionEntity.getIsActive())
                .createdAt(optionEntity.getCreatedAt())
                .updatedAt(optionEntity.getUpdatedAt())
                .build();
    }

    @Override
    public void removeOptionFromQuestion(UUID questionId, UUID optionId) {
        if (!questionOptionRepository.existsByQuestionQuestionIdAndOptionOptionId(questionId, optionId)) {
            throw new ResourceNotFoundException("Option not found in this question");
        }
        questionOptionRepository.deleteByQuestionQuestionIdAndOptionOptionId(questionId, optionId);
        log.info("Removed option {} from question {}", optionId, questionId);
    }

    private OptionEntity getOption(UUID id) {
        OptionEntity option = optionRepository.findByOptionIdAndIsDeletedFalse(id);
        if (option == null) {
            throw new ResourceNotFoundException("Option not found: " + id);
        }
        return option;
    }
}

