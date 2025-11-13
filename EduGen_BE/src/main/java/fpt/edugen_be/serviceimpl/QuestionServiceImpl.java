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
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.repository.OptionRepository;
import fpt.edugen_be.repository.QuestionOptionRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.LevelService;
import fpt.edugen_be.service.QuestionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuestionServiceImpl implements QuestionService {

    private final QuestionRepository questionRepository;
    private final OptionRepository optionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final LevelRepository levelRepository;
    private final LevelService levelService;
    
    @Lazy
    @Autowired
    private DashboardService dashboardService;       

    @Override
    public QuestionResponse getQuestionById(Long id) {
        QuestionEntity questionEntity = getQuestion(id);

        log.info(QuestionConstant.LOG_INFO_SHOWING_QUESTION + id);
        return getQuestionResponse(questionEntity);
    }

    @Override
    public List<LevelResponse> getLevelList() {
        return levelService.getAll();
    }

    @Override
    public PageResponse<QuestionResponse> searchQuestions(String keyword,
                                                          Long gradeId,
                                                          Long topicId,
                                                          Long lessonId,
                                                          Long levelId,
                                                          String questionType,
                                                          Pageable pageable) {
        Specification<QuestionEntity> spec = (root, query, cb) -> {
            if (query != null) {
                query.distinct(true);
            }
            return cb.isFalse(root.get("isDeleted"));
        };

        if (keyword != null && !keyword.isBlank()) {
            String normalizedKeyword = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, query, cb) ->
                    cb.like(cb.lower(root.get("questionText")), normalizedKeyword));
        }

        if (gradeId != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.join("grade", JoinType.LEFT).get("gradeId"), gradeId));
        }

        if (lessonId != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.join("lesson", JoinType.LEFT).get("id"), lessonId));
        }

        if (topicId != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(
                            root.join("lesson", JoinType.LEFT)
                                    .join("topic", JoinType.LEFT)
                                    .get("id"),
                            topicId));
        }

        if (levelId != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.join("level").get("id"), levelId));
        }

        if (questionType != null && !questionType.isBlank()) {
            QuestionTypeEnums type = validateQuestionType(questionType);
            spec = spec.and((root, query, cb) -> cb.equal(root.get("questionType"), type));
        }

        Page<QuestionEntity> questionPage = questionRepository.findAll(spec, pageable);

        List<QuestionResponse> questionResponses = questionPage.getContent().stream()
                .map(this::getQuestionResponse)
                .toList();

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
        // Tạo QuestionEntity và set các field trực tiếp
        QuestionEntity questionEntity = QuestionEntity.builder()
                .questionText(creationQuestionRequest.getQuestionText())
                .explanationText(creationQuestionRequest.getExplanationText())
                .imgUrl(creationQuestionRequest.getImgUrl())
                .build();

        //Kiểm tra các thuộc tính quan trọng
        Level level = findLevelById(creationQuestionRequest.getLevelId());
        questionEntity.setLevel(level);
        questionEntity.setQuestionType(validateQuestionType(creationQuestionRequest.getQuestionType()));
        
        // Set search field for searching - use questionText only
        String searchText = (creationQuestionRequest.getQuestionText() != null ? creationQuestionRequest.getQuestionText() : "");
        questionEntity.setSearch(searchText.trim().toLowerCase());

        // Set default values
        questionEntity.setDeleted(false);
        questionEntity.setActive(true);

        // Lưu question trước
        QuestionEntity savedQuestion = questionRepository.save(questionEntity);
        
        log.info("Question created successfully with ID: " + savedQuestion.getQuestionId());

        // Xử lý quan hệ n-n với Option: Tạo OptionEntity và QuestionOption
        if (creationQuestionRequest.getCreationOptionRequests() != null && 
            !creationQuestionRequest.getCreationOptionRequests().isEmpty()) {
            
            List<QuestionOption> questionOptions = new ArrayList<>();
            int orderIndex = 0;
            
            for (var optionRequest : creationQuestionRequest.getCreationOptionRequests()) {
                // Tạo OptionEntity và set các field trực tiếp
                OptionEntity optionEntity = OptionEntity.builder()
                        .optionText(optionRequest.getOptionText())
                        .explanationOption(optionRequest.getExplanationOption())
                        .isCorrect(optionRequest.getIsCorrect() != null ? optionRequest.getIsCorrect() : false)
                        .orderIndex(orderIndex)
                        .build();
                optionEntity.setDeleted(false);
                optionEntity.setActive(true);
                OptionEntity savedOption = optionRepository.save(optionEntity);

                // Tạo QuestionOption join entity
                QuestionOption questionOption = QuestionOption.builder()
                        .question(savedQuestion)
                        .option(savedOption)
                        .orderIndex(orderIndex)
                        .build();
                questionOption.setDeleted(false);
                questionOption.setActive(true);
                
                questionOptions.add(questionOption);
                orderIndex++;
            }
            
            questionOptionRepository.saveAll(questionOptions);
        }

        log.info(QuestionConstant.LOG_INFO_CREATING_QUESTION);
        dashboardService.triggerDashboardUpdate();
        return true;
    }

    @Override
    public boolean updateQuestion(Long id, UpdationQuestionRequest updationQuestionRequest) {
        QuestionEntity questionEntity = getQuestion(id);

        // Set các field trực tiếp từ request
        questionEntity.setQuestionText(updationQuestionRequest.getQuestionText());
        questionEntity.setExplanationText(updationQuestionRequest.getExplanationText());
        questionEntity.setImgUrl(updationQuestionRequest.getImgUrl());

        //Kiểm tra các thuộc tính quan trọng
        Level level = findLevelById(updationQuestionRequest.getLevelId());
        questionEntity.setLevel(level);
        questionEntity.setQuestionType(validateQuestionType(updationQuestionRequest.getQuestionType()));
        
        // Set isDeleted và isActive nếu có
        if (updationQuestionRequest.getIsDeleted() != null) {
            questionEntity.setDeleted(updationQuestionRequest.getIsDeleted());
        }
        if (updationQuestionRequest.getIsActive() != null) {
            questionEntity.setActive(updationQuestionRequest.getIsActive());
        }
        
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
                    optionEntity.setDeleted(updOption.getIsDeleted() != null ? updOption.getIsDeleted() : false);
                    optionEntity.setActive(updOption.getIsActive() != null ? updOption.getIsActive() : true);
                    OptionEntity savedOption = optionRepository.save(optionEntity);

                    // Tạo QuestionOption join entity
                    QuestionOption questionOption = QuestionOption.builder()
                            .question(questionEntity)
                            .option(savedOption)
                            .orderIndex(orderIndex)
                            .build();
                    questionOption.setDeleted(false);
                    questionOption.setActive(true);
                    
                    questionOptions.add(questionOption);
                    orderIndex++;
                }
                
                questionOptionRepository.saveAll(questionOptions);
            }
        }

        log.info(QuestionConstant.LOG_INFO_UPDATING_QUESTION + id);
        dashboardService.triggerDashboardUpdate();
        return true;
    }

    @Override
    public boolean deleteQuestion(Long id) {
        QuestionEntity questionEntity = getQuestion(id);
        questionEntity.setDeleted(true);
        log.info(QuestionConstant.LOG_INFO_DELETING_QUESTION + id);
        questionRepository.save(questionEntity);
        dashboardService.triggerDashboardUpdate();
        return true;
    }

    @Override
    @Transactional(readOnly = true)
    public long getTotalQuestions() {
        return questionRepository.findAll().stream()
                .filter(question -> !question.isDeleted())
                .count();
    }

    @Override
    public boolean restoreQuestion(Long id) {
        QuestionEntity questionEntity = questionRepository.findByQuestionIdAndIsDeletedTrue(id);
        if (questionEntity == null) {
            throw new ResourceNotFoundException(QuestionConstant.MESSAGE_FAILED_QUESTION_NOT_FOUND);
        }
        questionEntity.setDeleted(false);
        log.info("Khôi phục câu hỏi: {}", id);
        questionRepository.save(questionEntity);
        dashboardService.triggerDashboardUpdate();
        return true;
    }

    private QuestionEntity getQuestion(Long id) {
        QuestionEntity questionEntity = questionRepository.findByQuestionIdAndIsDeletedFalse(id);
        if(questionEntity == null) {
            log.warn(QuestionConstant.LOG_FAILED_QUESTION_NOT_FOUND + id);
            throw new ResourceNotFoundException(QuestionConstant.MESSAGE_FAILED_QUESTION_NOT_FOUND);
        }
        return questionEntity;
    }

    private QuestionResponse getQuestionResponse(QuestionEntity questionEntity) {
        // Tạo QuestionResponse và set các field trực tiếp
        QuestionResponse questionResponse = QuestionResponse.builder()
                .questionId(questionEntity.getQuestionId())
                .questionType(questionEntity.getQuestionType())
                .questionText(questionEntity.getQuestionText())
                .explanationText(questionEntity.getExplanationText())
                .imgUrl(questionEntity.getImgUrl())
                .isDeleted(questionEntity.isDeleted())
                .isActive(questionEntity.isActive())
                .createdAt(questionEntity.getCreatedAt())
                .updatedAt(questionEntity.getUpdatedAt())
                .build();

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
                .filter(qo -> !qo.isDeleted() && !qo.getOption().isDeleted())
                .sorted((o1, o2) -> {
                    Integer index1 = o1.getOrderIndex() != null ? o1.getOrderIndex() : 0;
                    Integer index2 = o2.getOrderIndex() != null ? o2.getOrderIndex() : 0;
                    return index1.compareTo(index2);
                })
                .map(QuestionOption::getOption)
                .map(this::toOptionResponse)
                .collect(Collectors.toList());
        
        questionResponse.setOptions(optionResponses);
        return questionResponse;
    }

    // Helper method để map OptionEntity sang OptionResponse
    private OptionResponse toOptionResponse(OptionEntity optionEntity) {
        return OptionResponse.builder()
                .optionId(optionEntity.getOptionId())
                .optionText(optionEntity.getOptionText())
                .explanationOption(optionEntity.getExplanationOption())
                .isCorrect(optionEntity.getIsCorrect())
                .orderIndex(optionEntity.getOrderIndex())
                .isDeleted(optionEntity.isDeleted())
                .isActive(optionEntity.isActive())
                .createdAt(optionEntity.getCreatedAt())
                .updatedAt(optionEntity.getUpdatedAt())
                .build();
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
        
        if (level.isDeleted()) {
            throw new EntityValidationException("Level đã bị xóa: " + levelId);
        }
        
        return level;
    }
}
