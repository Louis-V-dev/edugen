package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.QuestionConstant;
import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.question.UpdationQuestionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import fpt.edugen_be.dto.response.QuestionResponse;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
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
import fpt.edugen_be.service.GradeService;
import fpt.edugen_be.service.LessonService;
import fpt.edugen_be.service.LevelService;
import fpt.edugen_be.service.QuestionService;
import fpt.edugen_be.specification.QuestionSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;


@Service
@RequiredArgsConstructor
@Slf4j
public class QuestionServiceImpl implements QuestionService {

    private final QuestionRepository questionRepository;
    private final OptionRepository optionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final LevelRepository levelRepository;
    private final LevelService levelService;
    private final GradeService gradeService;
    private final LessonService lessonService;

    
    @Lazy
    @Autowired
    private DashboardService dashboardService;       

    @Override
    public QuestionResponse getQuestionById(Long id) {
        QuestionEntity questionEntity = getQuestion(id);

        log.info(QuestionConstant.LOG_INFO_SHOWING_QUESTION, id);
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
        log.info(QuestionConstant.LOG_INFO_SEARCHING_QUESTIONS, keyword, gradeId, topicId, lessonId, levelId, questionType);

        Specification<QuestionEntity> spec = buildSearchSpecification(keyword, gradeId, topicId, lessonId, levelId, questionType);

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

    private Specification<QuestionEntity> buildSearchSpecification(String keyword,
                                                                   Long gradeId,
                                                                   Long topicId,
                                                                   Long lessonId,
                                                                   Long levelId,
                                                                   String questionType) {
        Specification<QuestionEntity> spec = QuestionSpecification.notDeleted();

        Specification<QuestionEntity> keywordSpec = QuestionSpecification.hasKeyword(keyword);
        if (keywordSpec != null) {
            spec = spec.and(keywordSpec);
        }

        Specification<QuestionEntity> gradeSpec = QuestionSpecification.hasGradeId(gradeId);
        if (gradeSpec != null) {
            spec = spec.and(gradeSpec);
        }

        Specification<QuestionEntity> lessonSpec = QuestionSpecification.hasLessonId(lessonId);
        if (lessonSpec != null) {
            spec = spec.and(lessonSpec);
        }

        Specification<QuestionEntity> topicSpec = QuestionSpecification.hasTopicId(topicId);
        if (topicSpec != null) {
            spec = spec.and(topicSpec);
        }

        Specification<QuestionEntity> levelSpec = QuestionSpecification.hasLevelId(levelId);
        if (levelSpec != null) {
            spec = spec.and(levelSpec);
        }

        if (questionType != null && !questionType.isBlank()) {
            QuestionTypeEnums type = validateQuestionType(questionType);
            Specification<QuestionEntity> questionTypeSpec = QuestionSpecification.hasQuestionType(type);
            if (questionTypeSpec != null) {
                spec = spec.and(questionTypeSpec);
            }
        }

        return spec;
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
        
        // Set grade nếu có gradeId
        if (creationQuestionRequest.getGradeId() != null) {
            Grade grade = gradeService.getGradeEntityById(creationQuestionRequest.getGradeId());
            questionEntity.setGrade(grade);
        }
        
        // Set lesson nếu có lessonId
        if (creationQuestionRequest.getLessonId() != null) {
            Lesson lesson = lessonService.getLessonEntityById(creationQuestionRequest.getLessonId());
            questionEntity.setLesson(lesson);
        }
        
        // Set search field for searching - use questionText only
        String searchText = (creationQuestionRequest.getQuestionText() != null ? creationQuestionRequest.getQuestionText() : "");
        questionEntity.setSearch(searchText.trim().toLowerCase());

        // Set default values
        questionEntity.setDeleted(false);
        questionEntity.setActive(true);

        // Lưu question trước
        QuestionEntity savedQuestion = questionRepository.save(questionEntity);
        
        log.info(QuestionConstant.LOG_SUCCESS_CREATE_QUESTION, savedQuestion.getQuestionId());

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
                        .isCorrect(Objects.requireNonNullElse(optionRequest.getIsCorrect(), false))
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

        // Update basic fields
        updateQuestionBasicFields(questionEntity, updationQuestionRequest);
        
        // Update relationships
        updateQuestionGrade(questionEntity, updationQuestionRequest.getGradeId());
        updateQuestionLesson(questionEntity, updationQuestionRequest.getLessonId());
        updateQuestionStatus(questionEntity, updationQuestionRequest.getIsDeleted(), updationQuestionRequest.getIsActive());
        
        // Update search field
        updateQuestionSearchField(questionEntity, updationQuestionRequest.getQuestionText());

        questionRepository.save(questionEntity);

        // Update options if provided
        updateQuestionOptions(questionEntity, id, updationQuestionRequest.getUpdationOptionRequests());

        log.info(QuestionConstant.LOG_SUCCESS_UPDATE_QUESTION, id);
        dashboardService.triggerDashboardUpdate();
        return true;
    }

    private void updateQuestionBasicFields(QuestionEntity questionEntity, UpdationQuestionRequest request) {
        questionEntity.setQuestionText(request.getQuestionText());
        questionEntity.setExplanationText(request.getExplanationText());
        questionEntity.setImgUrl(request.getImgUrl());
        
        Level level = findLevelById(request.getLevelId());
        questionEntity.setLevel(level);
        questionEntity.setQuestionType(validateQuestionType(request.getQuestionType()));
    }

    private void updateQuestionGrade(QuestionEntity questionEntity, Long gradeId) {
        Grade grade = gradeId != null ? gradeService.getGradeEntityById(gradeId) : null;
        questionEntity.setGrade(grade);
    }

    private void updateQuestionLesson(QuestionEntity questionEntity, Long lessonId) {
        Lesson lesson = lessonId != null ? lessonService.getLessonEntityById(lessonId) : null;
        questionEntity.setLesson(lesson);
    }

    private void updateQuestionStatus(QuestionEntity questionEntity, Boolean isDeleted, Boolean isActive) {
        if (isDeleted != null) {
            questionEntity.setDeleted(isDeleted);
        }
        if (isActive != null) {
            questionEntity.setActive(isActive);
        }
    }

    private void updateQuestionSearchField(QuestionEntity questionEntity, String questionText) {
        String searchText = Objects.requireNonNullElse(questionText, "");
        questionEntity.setSearch(searchText.trim().toLowerCase());
    }

    private void updateQuestionOptions(QuestionEntity questionEntity, Long questionId, List<UpdationOptionRequest> updationOptionRequests) {
        if (updationOptionRequests == null || updationOptionRequests.isEmpty()) {
            return;
        }

        // Xóa các QuestionOption cũ
        questionOptionRepository.deleteByQuestionQuestionId(questionId);

        // Thêm các option mới từ request
        List<QuestionOption> questionOptions = new ArrayList<>();
        int orderIndex = 0;
        
        for (var updOption : updationOptionRequests) {
            OptionEntity optionEntity = buildOptionEntity(updOption, orderIndex);
            OptionEntity savedOption = optionRepository.save(optionEntity);

            QuestionOption questionOption = buildQuestionOption(questionEntity, savedOption, orderIndex);
            questionOptions.add(questionOption);
            orderIndex++;
        }
        
        questionOptionRepository.saveAll(questionOptions);
    }

    private OptionEntity buildOptionEntity(UpdationOptionRequest updOption, int orderIndex) {
        OptionEntity optionEntity = OptionEntity.builder()
                .optionText(updOption.getOptionText())
                .explanationOption(updOption.getExplanationOption())
                .isCorrect(updOption.getIsCorrect())
                .orderIndex(orderIndex)
                .build();
        optionEntity.setDeleted(Objects.requireNonNullElse(updOption.getIsDeleted(), false));
        optionEntity.setActive(Objects.requireNonNullElse(updOption.getIsActive(), true));
        return optionEntity;
    }

    private QuestionOption buildQuestionOption(QuestionEntity questionEntity, OptionEntity optionEntity, int orderIndex) {
        QuestionOption questionOption = QuestionOption.builder()
                .question(questionEntity)
                .option(optionEntity)
                .orderIndex(orderIndex)
                .build();
        questionOption.setDeleted(false);
        questionOption.setActive(true);
        return questionOption;
    }

    @Override
    public boolean deleteQuestion(Long id) {
        QuestionEntity questionEntity = getQuestion(id);
        questionEntity.setDeleted(true);
        log.info(QuestionConstant.LOG_INFO_DELETING_QUESTION, id);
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
        log.info(QuestionConstant.LOG_SUCCESS_RESTORE_QUESTION, id);
        questionRepository.save(questionEntity);
        dashboardService.triggerDashboardUpdate();
        return true;
    }

    private QuestionEntity getQuestion(Long id) {
        QuestionEntity questionEntity = questionRepository.findByQuestionIdAndIsDeletedFalse(id);
        if(questionEntity == null) {
            log.warn(QuestionConstant.LOG_FAILED_QUESTION_NOT_FOUND, id);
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

        // Map Grade entity sang gradeId và gradeName
        if (questionEntity.getGrade() != null) {
            questionResponse.setGradeId(questionEntity.getGrade().getGradeId());
            questionResponse.setGradeName(questionEntity.getGrade().getGradeName());
        }

        // Map Lesson entity sang lessonId và lessonName
        if (questionEntity.getLesson() != null) {
            questionResponse.setLessonId(questionEntity.getLesson().getId());
            questionResponse.setLessonName(questionEntity.getLesson().getLessonName());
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
                .toList();
        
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
            log.warn(QuestionConstant.LOG_FAILED_INVALID_QUESTION_TYPE, value);
            throw new EntityValidationException(QuestionConstant.MESSAGE_FAILED_INVALID_QUESTION_TYPE);
        }
    }

    private Level findLevelById(Long levelId) {
        if (levelId == null) {
            throw new EntityValidationException(QuestionConstant.MESSAGE_FAILED_LEVEL_ID_EMPTY);
        }
        Level level = levelRepository.findById(levelId)
                .orElseThrow(() -> {
                    log.warn(QuestionConstant.LOG_FAILED_INVALID_LEVEL, levelId);
                    return new EntityValidationException(String.format(QuestionConstant.MESSAGE_FAILED_LEVEL_NOT_FOUND, levelId));
                });
        
        if (level.isDeleted()) {
            throw new EntityValidationException(String.format(QuestionConstant.MESSAGE_FAILED_LEVEL_DELETED, levelId));
        }
        
        return level;
    }
}
