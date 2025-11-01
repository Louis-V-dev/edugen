package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.QuestionConstant;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.question.UpdationQuestionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import fpt.edugen_be.dto.response.QuestionResponse;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.entity.OptionEntity;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.entity.QuestionOption;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.exception.EntityValidationException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.mapper.OptionMapper;
import fpt.edugen_be.mapper.QuestionMapper;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.repository.OptionRepository;
import fpt.edugen_be.repository.QuestionOptionRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.service.LevelService;
import fpt.edugen_be.service.QuestionService;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
@Slf4j
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class QuestionServiceImpl implements QuestionService {

    QuestionRepository questionRepository;
    QuestionMapper questionMapper;
    OptionMapper optionMapper;
    OptionRepository optionRepository;
    QuestionOptionRepository questionOptionRepository;
    LevelRepository levelRepository;
    LevelService levelService;

    @Override
    public QuestionResponse getQuestionById(UUID id) {
        QuestionEntity questionEntity = getQuestion(id);

        log.info(QuestionConstant.LOG_INFO_SHOWING_QUESTION + id);
        return getQuestionResponse(questionEntity);
    }

    @Override
    public List<LevelResponse> getLevelList() {
        return levelService.findAll();
    }

    @Override
    public PageResponse<QuestionResponse> searchQuestions(String keyword, Pageable pageable) {
        Page<QuestionEntity> questionPage = questionRepository
                .findBySearchContainingIgnoreCaseAndIsDeletedFalse(keyword, pageable);
        
        List<QuestionResponse> questionResponses = questionPage.getContent().stream()
                .map(this::getQuestionResponse)
                .collect(Collectors.toList());
        
        return PageResponse.<QuestionResponse>builder()
                .page(questionPage.getNumber())
                .size(questionPage.getSize())
                .totalPages(questionPage.getTotalPages())
                .totalElements(questionPage.getTotalElements())
                .data(questionResponses)
                .build();
    }

    @Override
    public boolean addQuestion(CreationQuestionRequest creationQuestionRequest) {
        QuestionEntity questionEntity = questionMapper.toEntity(creationQuestionRequest);

        //Kiểm tra các thuộc tính quan trọng
        Level level = findLevelById(creationQuestionRequest.getLevelId());
        questionEntity.setLevel(level);
        questionEntity.setQuestionType(validateQuestionType(creationQuestionRequest.getQuestionType()));
        
        // Set search field for searching - use questionText only
        String searchText = (creationQuestionRequest.getQuestionText() != null ? creationQuestionRequest.getQuestionText() : "");
        questionEntity.setSearch(searchText.trim().toLowerCase());

        // Set default values
        questionEntity.setIsDeleted(false);
        questionEntity.setIsActive(true);

        // Lưu question trước
        QuestionEntity savedQuestion = questionRepository.save(questionEntity);
        
        log.info("Question created successfully with ID: " + savedQuestion.getQuestionId());

        // Xử lý quan hệ n-n với Option: Tạo OptionEntity và QuestionOption
        if (creationQuestionRequest.getCreationOptionRequests() != null && 
            !creationQuestionRequest.getCreationOptionRequests().isEmpty()) {
            
            List<QuestionOption> questionOptions = new ArrayList<>();
            int orderIndex = 0;
            
            for (var optionRequest : creationQuestionRequest.getCreationOptionRequests()) {
                // Tạo hoặc lấy OptionEntity
                OptionEntity optionEntity = optionMapper.toOptionEntity(optionRequest);
                optionEntity.setOrderIndex(orderIndex);
                optionEntity.setIsDeleted(false);
                optionEntity.setIsActive(true);
                OptionEntity savedOption = optionRepository.save(optionEntity);

                // Tạo QuestionOption join entity
                QuestionOption questionOption = QuestionOption.builder()
                        .question(savedQuestion)
                        .option(savedOption)
                        .orderIndex(orderIndex)
                        .build();
                questionOption.setIsDeleted(false);
                questionOption.setIsActive(true);
                
                questionOptions.add(questionOption);
                orderIndex++;
            }
            
            questionOptionRepository.saveAll(questionOptions);
        }

        log.info(QuestionConstant.LOG_INFO_CREATING_QUESTION);
        return true;
    }

    @Override
    public boolean updateQuestion(UUID id, UpdationQuestionRequest updationQuestionRequest) {
        QuestionEntity questionEntity = getQuestion(id);

        questionMapper.toUpdate(questionEntity, updationQuestionRequest);

        //Kiểm tra các thuộc tính quan trọng
        Level level = findLevelById(updationQuestionRequest.getLevelId());
        questionEntity.setLevel(level);
        questionEntity.setQuestionType(validateQuestionType(updationQuestionRequest.getQuestionType()));
        questionEntity.setIsDeleted(updationQuestionRequest.getIsDeleted());
        questionEntity.setIsActive(updationQuestionRequest.getIsActive());
        
        // Update search field for searching - use questionText only
        String searchText = (updationQuestionRequest.getQuestionText() != null ? updationQuestionRequest.getQuestionText() : "");
        questionEntity.setSearch(searchText.trim().toLowerCase());

        questionRepository.save(questionEntity);
        
        log.info("Question updated successfully with ID: " + id);

        // Xử lý cập nhật quan hệ n-n với Option
        if (updationQuestionRequest.getUpdationOptionRequests() != null) {
            // Xóa các QuestionOption cũ
            questionOptionRepository.deleteByQuestionQuestionId(id);

            // Thêm các option mới từ request
            if (!updationQuestionRequest.getUpdationOptionRequests().isEmpty()) {
                List<QuestionOption> questionOptions = new ArrayList<>();
                int orderIndex = 0;
                
                for (var updOption : updationQuestionRequest.getUpdationOptionRequests()) {
                    // Tạo hoặc cập nhật OptionEntity
                    OptionEntity optionEntity = OptionEntity.builder()
                            .optionText(updOption.getOptionText())
                            .explanationOption(updOption.getExplanationOption())
                            .isCorrect(updOption.getIsCorrect())
                            .orderIndex(orderIndex)
                            .build();
                    // Set các field từ BaseEntity
                    optionEntity.setIsDeleted(updOption.getIsDeleted() != null ? updOption.getIsDeleted() : false);
                    optionEntity.setIsActive(updOption.getIsActive() != null ? updOption.getIsActive() : true);
                    OptionEntity savedOption = optionRepository.save(optionEntity);

                    // Tạo QuestionOption join entity
                    QuestionOption questionOption = QuestionOption.builder()
                            .question(questionEntity)
                            .option(savedOption)
                            .orderIndex(orderIndex)
                            .build();
                    questionOption.setIsDeleted(false);
                    questionOption.setIsActive(true);
                    
                    questionOptions.add(questionOption);
                    orderIndex++;
                }
                
                questionOptionRepository.saveAll(questionOptions);
            }
        }

        log.info(QuestionConstant.LOG_INFO_UPDATING_QUESTION + id);
        return true;
    }

    @Override
    public boolean deleteQuestion(UUID id) {
        QuestionEntity questionEntity = getQuestion(id);
        questionEntity.setIsDeleted(true);
        log.info(QuestionConstant.LOG_INFO_DELETING_QUESTION + id);
        questionRepository.save(questionEntity);
        return true;
    }

    @Override
    public boolean restoreQuestion(UUID id) {
        QuestionEntity questionEntity = questionRepository.findByQuestionIdAndIsDeletedTrue(id);
        if (questionEntity == null) {
            throw new ResourceNotFoundException(QuestionConstant.MESSAGE_FAILED_QUESTION_NOT_FOUND);
        }
        questionEntity.setIsDeleted(false);
        log.info("Khôi phục câu hỏi: {}", id);
        questionRepository.save(questionEntity);
        return true;
    }

    private QuestionEntity getQuestion(UUID id) {
        QuestionEntity questionEntity = questionRepository.findByQuestionIdAndIsDeletedFalse(id);
        if(questionEntity == null) {
            log.warn(QuestionConstant.LOG_FAILED_QUESTION_NOT_FOUND + id);
            throw new ResourceNotFoundException(QuestionConstant.MESSAGE_FAILED_QUESTION_NOT_FOUND);
        }
        return questionEntity;
    }

    private QuestionResponse getQuestionResponse(QuestionEntity questionEntity) {
        QuestionResponse questionResponse = questionMapper.toResponse(questionEntity);

        // Map Level entity sang LevelResponse
        if (questionEntity.getLevel() != null) {
            LevelResponse levelResponse = LevelResponse.builder()
                    .id(questionEntity.getLevel().getId())
                    .name(questionEntity.getLevel().getName())
                    .displayOrder(questionEntity.getLevel().getDisplayOrder())
                    .build();
            questionResponse.setLevel(levelResponse);
        }

        // Lấy options từ quan hệ n-n thông qua QuestionOption
        List<QuestionOption> questionOptions = questionOptionRepository
                .findByQuestionQuestionId(questionEntity.getQuestionId());
        
        List<OptionResponse> optionResponses = questionOptions.stream()
                .filter(qo -> !qo.getIsDeleted() && !qo.getOption().getIsDeleted())
                .sorted((o1, o2) -> {
                    Integer index1 = o1.getOrderIndex() != null ? o1.getOrderIndex() : 0;
                    Integer index2 = o2.getOrderIndex() != null ? o2.getOrderIndex() : 0;
                    return index1.compareTo(index2);
                })
                .map(QuestionOption::getOption)
                .map(optionMapper::toOptionResponse)
                .collect(Collectors.toList());
        
        questionResponse.setOptions(optionResponses);
        return questionResponse;
    }

    private QuestionTypeEnums validateQuestionType(String value) {
        try {
            return QuestionTypeEnums.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            log.warn(QuestionConstant.LOG_FAILED_INVALID_QUESTION_TYPE + value);
            throw new EntityValidationException(QuestionConstant.MESSAGE_FAILED_INVALID_QUESTION_TYPE);
        }
    }

    private Level findLevelById(Long levelId) {
        if (levelId == null) {
            throw new EntityValidationException("Level ID không được để trống");
        }
        Level level = levelRepository.findById(levelId)
                .orElseThrow(() -> {
                    log.warn(QuestionConstant.LOG_FAILED_INVALID_LEVEL + levelId);
                    return new EntityValidationException("Level không tồn tại với ID: " + levelId);
                });
        
        if (level.getIsDeleted()) {
            throw new EntityValidationException("Level đã bị xóa: " + levelId);
        }
        
        return level;
    }
}
