package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.*;
import fpt.edugen_be.dto.request.MatrixDetailRequest;
import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.entity.*;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.exception.EntityValidationException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.*;
import fpt.edugen_be.specification.MatrixDetailSpecification;
import fpt.edugen_be.service.MatrixDetailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatrixDetailServiceImpl implements MatrixDetailService {

    private final MatrixDetailRepository matrixDetailRepository;
    private final MatrixRepository matrixRepository;
    private final TopicRepository topicRepository;
    private final LevelRepository levelRepository;
    private final SkillRepository skillRepository;

    @Override
    public List<MatrixDetailResponse> getAll() {
        return matrixDetailRepository.findAll().stream()
                .filter(matrixDetail -> !matrixDetail.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public PageResponse<MatrixDetailResponse> getAll(Pageable pageable) {
        Specification<MatrixDetail> spec = Specification.allOf(MatrixDetailSpecification.notDeleted());
        Page<MatrixDetail> page = matrixDetailRepository.findAll(spec, pageable);
        List<MatrixDetailResponse> data = page.getContent().stream().map(this::toResponse).toList();
        return PageResponse.<MatrixDetailResponse>builder()
                .data(data)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    @Override
    public MatrixDetailResponse getById(Long id) {
        log.info(MatrixDetailConstant.LOG_INFO_SHOWING_MATRIX_DETAIL, id);
        MatrixDetail matrixDetail = getMatrixDetailEntityById(id);
        return toResponse(matrixDetail);
    }

    @Override
    public MatrixDetailResponse create(MatrixDetailRequest request) {
        log.info(MatrixDetailConstant.LOG_INFO_CREATING_MATRIX_DETAIL, request.getMatrixId());

        Matrix matrix = matrixRepository.findById(request.getMatrixId())
                .orElseThrow(() -> {
                    log.warn(MatrixConstant.LOG_FAILED_MATRIX_NOT_FOUND, request.getMatrixId());
                    return new ResourceNotFoundException(MatrixConstant.MESSAGE_FAILED_MATRIX_NOT_FOUND);
                });

        // Validate và lấy danh sách topics
        List<Topic> topics = request.getTopicIds().stream()
                .map(topicId -> topicRepository.findById(topicId)
                        .orElseThrow(() -> {
                            log.warn(TopicConstant.LOG_FAILED_TOPIC_NOT_FOUND, topicId);
                            return new ResourceNotFoundException(
                                    String.format(TopicConstant.MESSAGE_FAILED_TOPIC_NOT_FOUND + " (ID: %d)", topicId));
                        }))
                .toList();

        Level level = levelRepository.findById(request.getLevelId())
                .orElseThrow(() -> {
                    log.warn(LevelConstant.LOG_FAILED_LEVEL_NOT_FOUND, request.getLevelId());
                    return new ResourceNotFoundException(LevelConstant.MESSAGE_FAILED_LEVEL_NOT_FOUND);
                });

        QuestionTypeEnums questionType = isValidQuestionTypeEnum(request.getQuestionType());

        Skill skill = null;
        if (request.getSkillId() != null) {
            skill = skillRepository.findById(request.getSkillId())
                    .orElseThrow(() -> {
                        log.warn(SkillConstant.LOG_FAILED_SKILL_NOT_FOUND, request.getSkillId());
                        return new ResourceNotFoundException(SkillConstant.MESSAGE_FAILED_INVALID_SKILL_NOT_FOUND);
                    });
        }

        // Tạo MatrixDetail và gán trực tiếp danh sách topics
        MatrixDetail matrixDetail = MatrixDetail.builder()
                .matrix(matrix)
                .topics(topics)
                .level(level)
                .questionType(questionType)
                .skill(skill)
                .quantity(request.getQuantity())
                .build();

        MatrixDetail savedMatrixDetail = matrixDetailRepository.save(matrixDetail);
        log.info(MatrixDetailConstant.LOG_SUCCESS_CREATE_MATRIX_DETAIL, savedMatrixDetail.getId());
        return toResponse(savedMatrixDetail);
    }

    @Override
    public MatrixDetailResponse update(Long id, MatrixDetailRequest request) {
        log.info(MatrixDetailConstant.LOG_INFO_UPDATING_MATRIX_DETAIL, id);

        MatrixDetail matrixDetail = getMatrixDetailEntityById(id);

        if (request.getMatrixId() != null) {
            Matrix matrix = matrixRepository.findById(request.getMatrixId())
                    .orElseThrow(() -> {
                        log.warn(MatrixConstant.LOG_FAILED_MATRIX_NOT_FOUND, request.getMatrixId());
                        return new ResourceNotFoundException(MatrixConstant.MESSAGE_FAILED_MATRIX_NOT_FOUND);
                    });
            matrixDetail.setMatrix(matrix);
        }

        // Cập nhật danh sách topics nếu có
        if (request.getTopicIds() != null && !request.getTopicIds().isEmpty()) {
            // Validate và lấy danh sách topics mới
            List<Topic> topics = request.getTopicIds().stream()
                    .map(topicId -> topicRepository.findById(topicId)
                            .orElseThrow(() -> {
                                log.warn(TopicConstant.LOG_FAILED_TOPIC_NOT_FOUND, topicId);
                                return new ResourceNotFoundException(
                                        String.format(TopicConstant.MESSAGE_FAILED_TOPIC_NOT_FOUND + " (ID: %d)", topicId));
                            }))
                    .collect(Collectors.toList());

            // Clear old topics và add new topics để Hibernate có thể track changes
            matrixDetail.getTopics().clear();
            matrixDetail.getTopics().addAll(topics);
        }

        if (request.getLevelId() != null) {
            Level level = levelRepository.findById(request.getLevelId())
                    .orElseThrow(() -> {
                        log.warn(LevelConstant.LOG_FAILED_LEVEL_NOT_FOUND, request.getLevelId());
                        return new ResourceNotFoundException(LevelConstant.MESSAGE_FAILED_LEVEL_NOT_FOUND);
                    });
            matrixDetail.setLevel(level);
        }

        QuestionTypeEnums questionType = isValidQuestionTypeEnum(request.getQuestionType());
        matrixDetail.setQuestionType(questionType);

        if (request.getSkillId() != null) {
            Skill skill = skillRepository.findById(request.getSkillId())
                    .orElseThrow(() -> {
                        log.warn(SkillConstant.LOG_FAILED_SKILL_NOT_FOUND, request.getSkillId());
                        return new ResourceNotFoundException(SkillConstant.MESSAGE_FAILED_INVALID_SKILL_NOT_FOUND);
                    });
            matrixDetail.setSkill(skill);
        }

        if (request.getQuantity() != null) {
            matrixDetail.setQuantity(request.getQuantity());
        }

        MatrixDetail updatedMatrixDetail = matrixDetailRepository.save(matrixDetail);
        log.info(MatrixDetailConstant.LOG_SUCCESS_UPDATE_MATRIX_DETAIL, id);
        return toResponse(updatedMatrixDetail);
    }

    @Override
    public void delete(Long id) {
        log.info(MatrixDetailConstant.LOG_INFO_DELETING_MATRIX_DETAIL, id);

        MatrixDetail matrixDetail = getMatrixDetailEntityById(id);
        matrixDetail.setDeleted(true);
        matrixDetailRepository.save(matrixDetail);

        log.info(MatrixDetailConstant.LOG_SUCCESS_DELETE_MATRIX_DETAIL, id);
    }

    @Override
    public MatrixDetailResponse restore(Long id) {
        log.info(MatrixDetailConstant.LOG_INFO_RESTORING_MATRIX_DETAIL, id);

        MatrixDetail matrixDetail = getMatrixDetailEntityById(id);
        if (!matrixDetail.isDeleted()) {
            log.warn(MatrixDetailConstant.LOG_FAILED_RESTORE_MATRIX_DETAIL, id);
            throw new IllegalStateException(MatrixDetailConstant.MESSAGE_FAILED_RESTORE_MATRIX_DETAIL);
        }
        matrixDetail.setDeleted(false);
        MatrixDetail restoredMatrixDetail = matrixDetailRepository.save(matrixDetail);

        log.info(MatrixDetailConstant.LOG_SUCCESS_RESTORE_MATRIX_DETAIL, id);
        return toResponse(restoredMatrixDetail);
    }

    @Override
    public PageResponse<MatrixDetailResponse> search(String keyword, Long matrixId, Long topicId, Pageable pageable) {
        Specification<MatrixDetail> spec = Specification.allOf(MatrixDetailSpecification.notDeleted());
        if (keyword != null && !keyword.isBlank()) {
            spec = spec.and(MatrixDetailSpecification.keywordLike(keyword));
        }
        if (matrixId != null) {
            spec = spec.and(MatrixDetailSpecification.hasMatrixId(matrixId));
        }
        if (topicId != null) {
            spec = spec.and(MatrixDetailSpecification.hasTopicId(topicId));
        }

        Page<MatrixDetail> page = matrixDetailRepository.findAll(spec, pageable);
        List<MatrixDetailResponse> data = page.getContent().stream().map(this::toResponse).toList();
        return PageResponse.<MatrixDetailResponse>builder()
                .data(data)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    private MatrixDetail getMatrixDetailEntityById(Long id) {
        return matrixDetailRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixDetailConstant.LOG_FAILED_MATRIX_DETAIL_NOT_FOUND, id);
                    return new ResourceNotFoundException(MatrixDetailConstant.MESSAGE_FAILED_MATRIX_DETAIL_NOT_FOUND);
                });
    }

    private MatrixDetailResponse toResponse(MatrixDetail matrixDetail) {
        // Convert danh sách topics trực tiếp từ List<Topic>
        List<MatrixDetailResponse.TopicInfo> topicInfos = matrixDetail.getTopics().stream()
                .map(this::toTopicInfo)
                .toList();

        return MatrixDetailResponse.builder()
                .id(matrixDetail.getId())
                .matrixId(matrixDetail.getMatrix() != null ? matrixDetail.getMatrix().getId() : null)
                .matrixName(matrixDetail.getMatrix() != null ? matrixDetail.getMatrix().getName() : null)
                .topics(topicInfos)
                .levelId(matrixDetail.getLevel() != null ? matrixDetail.getLevel().getId() : null)
                .levelName(matrixDetail.getLevel() != null ? matrixDetail.getLevel().getName() : null)
                .questionTypeId(matrixDetail.getQuestionType() != null ? matrixDetail.getQuestionType().getId() : null)
                .questionType(matrixDetail.getQuestionType() != null ? matrixDetail.getQuestionType().name() : null)
                .questionTypeName(matrixDetail.getQuestionType() != null ? matrixDetail.getQuestionType().getDisplayName() : null)
                .skillId(matrixDetail.getSkill() != null ? matrixDetail.getSkill().getId() : null)
                .skillName(matrixDetail.getSkill() != null ? matrixDetail.getSkill().getDisplayName() : null)
                .quantity(matrixDetail.getQuantity())
                .build();
    }

    private MatrixDetailResponse.TopicInfo toTopicInfo(Topic topic) {
        if (topic == null) {
            return MatrixDetailResponse.TopicInfo.builder()
                    .topicId(null)
                    .topicName("Chưa rõ chủ đề")
                    .lessons(List.of())
                    .build();
        }

        List<MatrixDetailResponse.LessonInfo> lessonInfos = topic.getLessons() != null
                ? topic.getLessons().stream()
                .filter(lesson -> lesson != null && !lesson.isDeleted())
                .map(lesson -> MatrixDetailResponse.LessonInfo.builder()
                        .lessonId(lesson.getId())
                        .lessonName(lesson.getLessonName())
                        .lessonOrder(lesson.getLessonOrder())
                        .build())
                .toList()
                : List.of();

        return MatrixDetailResponse.TopicInfo.builder()
                .topicId(topic.getId())
                .topicName(topic.getTopicName())
                .lessons(lessonInfos)
                .build();
    }

    private QuestionTypeEnums isValidQuestionTypeEnum(String questionType) {
        if (questionType == null || questionType.isBlank()) {
            log.warn("Question type is null or empty");
            throw new EntityValidationException("Question type is required");
        }

        try {
            return QuestionTypeEnums.valueOf(questionType.toUpperCase()); // Chuyển sang chữ hoa để tránh lỗi case-sensitive
        } catch (IllegalArgumentException e) {
            log.warn("Invalid question type: {}", questionType);
            throw new EntityValidationException("Invalid question type: " + questionType);
        }
    }
}
