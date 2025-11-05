package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.QuestionTypeConstant;
import fpt.edugen_be.dto.request.QuestionTypeRequest;
import fpt.edugen_be.dto.response.QuestionTypeResponse;
import fpt.edugen_be.entity.QuestionType;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.QuestionTypeRepository;
import fpt.edugen_be.service.QuestionTypeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class QuestionTypeServiceImpl implements QuestionTypeService {

    private final QuestionTypeRepository questionTypeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<QuestionTypeResponse> getAll() {
        return questionTypeRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public QuestionTypeResponse getById(Long id) {
        log.info(QuestionTypeConstant.LOG_INFO_SHOWING_QUESTION_TYPE, id);
        QuestionType questionType = getQuestionTypeEntityById(id);
        return mapToResponse(questionType);
    }

    @Override
    public QuestionTypeResponse create(QuestionTypeRequest request) {
        log.info(QuestionTypeConstant.LOG_INFO_CREATING_QUESTION_TYPE, request.getName());

        // Check if name already exists
        if (questionTypeRepository.findByName(request.getName()) != null) {
            log.warn(QuestionTypeConstant.LOG_FAILED_CREATE_QUESTION_TYPE, request.getName());
            throw new IllegalStateException(QuestionTypeConstant.MESSAGE_FAILED_INVALID_QUESTION_TYPE_ALREADY_EXISTS);
        }

        QuestionType questionType = mapToEntity(request);
        questionType.setDeleted(false);
        questionType.setActive(true);
        QuestionType savedQuestionType = questionTypeRepository.save(questionType);
        log.info(QuestionTypeConstant.LOG_SUCCESS_CREATE_QUESTION_TYPE, savedQuestionType.getId());
        return mapToResponse(savedQuestionType);
    }

    @Override
    public QuestionTypeResponse update(Long id, QuestionTypeRequest request) {
        log.info(QuestionTypeConstant.LOG_INFO_UPDATING_QUESTION_TYPE, id);

        QuestionType questionType = getQuestionTypeEntityById(id);

        // Check if name is being changed and already exists
        if (!questionType.getName().equals(request.getName())) {
            QuestionType existing = questionTypeRepository.findByName(request.getName());
            if (existing != null && !existing.getId().equals(id)) {
                log.warn(QuestionTypeConstant.LOG_FAILED_UPDATE_QUESTION_TYPE, request.getName());
                throw new IllegalStateException(
                        QuestionTypeConstant.MESSAGE_FAILED_INVALID_QUESTION_TYPE_ALREADY_EXISTS);
            }
        }

        mapUpdateToEntity(request, questionType);
        QuestionType updatedQuestionType = questionTypeRepository.save(questionType);
        log.info(QuestionTypeConstant.LOG_SUCCESS_UPDATE_QUESTION_TYPE, updatedQuestionType.getId());
        return mapToResponse(updatedQuestionType);
    }

    @Override
    public void delete(Long id) {
        log.info(QuestionTypeConstant.LOG_INFO_DELETING_QUESTION_TYPE, id);

        QuestionType questionType = getQuestionTypeEntityById(id);
        questionType.setDeleted(true);
        questionTypeRepository.save(questionType);

        log.info(QuestionTypeConstant.LOG_SUCCESS_DELETE_QUESTION_TYPE, id);
    }

    @Override
    public QuestionTypeResponse restore(Long id) {
        log.info(QuestionTypeConstant.LOG_INFO_RESTORING_QUESTION_TYPE, id);

        QuestionType questionType = getQuestionTypeEntityById(id);
        if (!questionType.isDeleted()) {
            log.warn(QuestionTypeConstant.LOG_FAILED_RESTORE_QUESTION_TYPE, id);
            throw new IllegalStateException(QuestionTypeConstant.MESSAGE_FAILED_INVALID_QUESTION_TYPE_NOT_DELETED);
        }
        questionType.setDeleted(false);
        QuestionType restoredQuestionType = questionTypeRepository.save(questionType);
        log.info(QuestionTypeConstant.LOG_SUCCESS_RESTORE_QUESTION_TYPE, restoredQuestionType.getId());
        return mapToResponse(restoredQuestionType);
    }

    // Helper methods
    private QuestionType getQuestionTypeEntityById(Long id) {
        return questionTypeRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(QuestionTypeConstant.LOG_FAILED_QUESTION_TYPE_NOT_FOUND, id);
                    return new ResourceNotFoundException(
                            QuestionTypeConstant.MESSAGE_FAILED_INVALID_QUESTION_TYPE_NOT_FOUND);
                });
    }

    // Mapping methods
    private QuestionType mapToEntity(QuestionTypeRequest request) {
        return QuestionType.builder()
                .name(request.getName())
                .displayName(request.getDisplayName())
                .description(request.getDescription())
                .displayOrder(request.getDisplayOrder())
                .build();
    }

    private QuestionTypeResponse mapToResponse(QuestionType questionType) {
        return QuestionTypeResponse.builder()
                .id(questionType.getId())
                .name(questionType.getName())
                .displayName(questionType.getDisplayName())
                .description(questionType.getDescription())
                .displayOrder(questionType.getDisplayOrder())
                .isDeleted(questionType.isDeleted())
                .isActive(questionType.isActive())
                .build();
    }

    private void mapUpdateToEntity(QuestionTypeRequest request, QuestionType questionType) {
        questionType.setName(request.getName());
        questionType.setDisplayName(request.getDisplayName());
        questionType.setDescription(request.getDescription());
        if (request.getDisplayOrder() != null) {
            questionType.setDisplayOrder(request.getDisplayOrder());
        }
    }
}
