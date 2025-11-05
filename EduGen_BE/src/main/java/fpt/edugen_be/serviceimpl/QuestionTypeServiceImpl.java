package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.QuestionTypeRequest;
import fpt.edugen_be.dto.response.QuestionTypeResponse;
import fpt.edugen_be.entity.QuestionType;
import fpt.edugen_be.repository.QuestionTypeRepository;
import fpt.edugen_be.service.QuestionTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class QuestionTypeServiceImpl implements QuestionTypeService {

    private final QuestionTypeRepository questionTypeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<QuestionTypeResponse> findAll() {
        return questionTypeRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public QuestionTypeResponse findById(Long id) {
        QuestionType questionType = questionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("QuestionType not found with id: " + id));
        return toResponse(questionType);
    }

    @Override
    public QuestionTypeResponse create(QuestionTypeRequest request) {
        // Check if name already exists
        if (questionTypeRepository.findByName(request.getName()) != null) {
            throw new RuntimeException("QuestionType with name '" + request.getName() + "' already exists");
        }

        QuestionType questionType = toEntity(request);
        questionType.setIsDeleted(false);
        questionType.setIsActive(true);
        QuestionType savedQuestionType = questionTypeRepository.save(questionType);
        return toResponse(savedQuestionType);
    }

    @Override
    public QuestionTypeResponse update(Long id, QuestionTypeRequest request) {
        QuestionType questionType = questionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("QuestionType not found with id: " + id));

        // Check if name is being changed and already exists
        if (!questionType.getName().equals(request.getName())) {
            QuestionType existing = questionTypeRepository.findByName(request.getName());
            if (existing != null && !existing.getId().equals(id)) {
                throw new RuntimeException("QuestionType with name '" + request.getName() + "' already exists");
            }
        }

        updateEntity(request, questionType);
        QuestionType updatedQuestionType = questionTypeRepository.save(questionType);
        return toResponse(updatedQuestionType);
    }

    @Override
    public void delete(Long id) {
        QuestionType questionType = questionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("QuestionType not found with id: " + id));
        questionType.setIsDeleted(true);
        questionTypeRepository.save(questionType);
    }

    @Override
    public QuestionTypeResponse restore(Long id) {
        QuestionType questionType = questionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("QuestionType not found with id: " + id));
        if (!questionType.getIsDeleted()) {
            throw new RuntimeException("QuestionType is not deleted");
        }
        questionType.setIsDeleted(false);
        QuestionType restoredQuestionType = questionTypeRepository.save(questionType);
        return toResponse(restoredQuestionType);
    }

    // Mapping methods
    private QuestionType toEntity(QuestionTypeRequest request) {
        return QuestionType.builder()
                .name(request.getName())
                .displayName(request.getDisplayName())
                .description(request.getDescription())
                .displayOrder(request.getDisplayOrder())
                .build();
    }

    private QuestionTypeResponse toResponse(QuestionType questionType) {
        return QuestionTypeResponse.builder()
                .id(questionType.getId())
                .name(questionType.getName())
                .displayName(questionType.getDisplayName())
                .description(questionType.getDescription())
                .displayOrder(questionType.getDisplayOrder())
                .isDeleted(questionType.getIsDeleted())
                .isActive(questionType.getIsActive())
                .build();
    }

    private void updateEntity(QuestionTypeRequest request, QuestionType questionType) {
        questionType.setName(request.getName());
        questionType.setDisplayName(request.getDisplayName());
        questionType.setDescription(request.getDescription());
        if (request.getDisplayOrder() != null) {
            questionType.setDisplayOrder(request.getDisplayOrder());
        }
    }
}

