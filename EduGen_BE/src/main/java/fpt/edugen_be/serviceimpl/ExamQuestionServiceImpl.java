package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamQuestionRequest;
import fpt.edugen_be.dto.response.ExamQuestionResponse;
import fpt.edugen_be.dto.response.OptionResponse;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.entity.ExamQuestion;
import fpt.edugen_be.entity.ExamRequirement;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.OptionEntity;
import fpt.edugen_be.entity.Passage;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.entity.QuestionOption;
import fpt.edugen_be.entity.Topic;
import fpt.edugen_be.enums.QuestionStatus;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.repository.ExamQuestionRepository;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.repository.ExamRequirementRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.PassageRepository;
import fpt.edugen_be.repository.QuestionOptionRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.service.ExamQuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamQuestionServiceImpl implements ExamQuestionService {

    private final ExamQuestionRepository examQuestionRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final ExamRequirementRepository examRequirementRepository;
    private final LessonRepository lessonRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final PassageRepository passageRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ExamQuestionResponse> findAll() {
        return examQuestionRepository.findAll().stream()
                .filter(examQuestion -> !examQuestion.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ExamQuestionResponse findById(Long id) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        return toResponse(examQuestion);
    }

    @Override
    public ExamQuestionResponse create(ExamQuestionRequest request) {
        ExamRequirement requirement = examRequirementRepository.findByIdAndIsDeletedFalse(request.getExamRequirementId())
                .orElseThrow(() -> new RuntimeException("Exam requirement not found with id: " + request.getExamRequirementId()));

        Exam exam = requirement.getExam();
        if (exam == null || !exam.getId().equals(request.getExamId())) {
            throw new IllegalArgumentException("Exam ID không khớp với yêu cầu được chọn");
        }

        // Skip quantity validation when creating exam questions during initial exam creation
        // Frontend already handles validation and ensures correct number of questions per requirement
        // This check is only needed when manually adding questions to an existing exam
        // Note: The check is disabled because:
        // 1. Frontend validates the selection before sending
        // 2. In the same transaction, count queries may be stale
        // 3. Requirement.currentQuantity may be stale if requirement was reloaded
        // 
        // If you need to re-enable this check, uncomment the code below:
        /*
        if (requirement.getRequiredQuantity() != null && requirement.getRequiredQuantity() > 0) {
            long dbCount = examQuestionRepository.countByRequirementIdAndIsDeletedFalse(requirement.getId());
            if (dbCount >= requirement.getRequiredQuantity()) {
                throw new IllegalStateException(
                        String.format("Yêu cầu này đã đủ số lượng câu hỏi theo ma trận (hiện tại: %d, yêu cầu: %d)", 
                                dbCount, requirement.getRequiredQuantity()));
            }
        }
        */

        QuestionEntity question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found with id: " + request.getQuestionId()));

        if (question.isDeleted()) {
            throw new IllegalStateException("Không thể sử dụng câu hỏi đã bị xóa");
        }

        // Validate question status - only APPROVED questions can be added to exams
        if (question.getStatus() == null || question.getStatus() != QuestionStatus.APPROVED) {
            throw new IllegalStateException("Chỉ có thể thêm câu hỏi đã được duyệt vào đề thi. Trạng thái hiện tại: " 
                    + (question.getStatus() != null ? question.getStatus() : "null"));
        }

        validateQuestionMatchesRequirement(question, requirement, request.getLessonId());

        // Flush before checking duplicate to ensure all pending saves are committed to DB
        // This prevents duplicate saves in the same transaction
        examQuestionRepository.flush();
        
        if (examQuestionRepository.existsByExamIdAndQuestion_QuestionIdAndIsDeletedFalse(exam.getId(), question.getQuestionId())) {
            throw new IllegalStateException("Câu hỏi đã tồn tại trong đề thi này");
        }

        String questionText = request.getQuestionText();
        if (questionText == null || questionText.isBlank()) {
            questionText = question.getQuestionText();
        }
        if (questionText == null || questionText.isBlank()) {
            throw new IllegalArgumentException("Nội dung câu hỏi không được để trống");
        }

        Integer displayOrder = request.getDisplayOrder();
        if (displayOrder == null) {
            displayOrder = Math.toIntExact(examQuestionRepository.countByExamIdAndIsDeletedFalse(exam.getId()) + 1);
        }

        Integer points = request.getPoints();
        if (points == null || points < 0) {
            points = 0;
        }

        ExamQuestion examQuestion = ExamQuestion.builder()
                .exam(exam)
                .question(question)
                .requirement(requirement)
                .questionText(questionText.trim())
                .displayOrder(displayOrder)
                .points(points)
                .build();
        examQuestion.setDeleted(false);
        examQuestion.setActive(true);

        // NOTE: DO NOT add examQuestion to exam.getExamQuestions() here!
        // This causes duplicate saves due to cascade = CascadeType.ALL on Exam.examQuestions
        // The bidirectional relationship is already set via examQuestion.setExam(exam)
        // Saving examQuestion separately is sufficient and prevents cascade duplicate saves
        
        // NOTE: DO NOT add examQuestion to requirement.getExamQuestions() here!
        // This causes duplicate saves due to cascade = CascadeType.ALL on ExamRequirement.examQuestions
        // The bidirectional relationship is already set via examQuestion.setRequirement(requirement)
        // Saving examQuestion separately is sufficient and prevents cascade duplicate saves
        
        // Add lesson to requirement.lessons if lessonId is provided
        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId()).orElse(null);
            if (lesson != null) {
                if (requirement.getLessons() == null) {
                    requirement.setLessons(new java.util.ArrayList<>());
                }
                // Add lesson if not already present
                if (!requirement.getLessons().contains(lesson)) {
                    requirement.getLessons().add(lesson);
                }
            }
        }
        
        requirement.setCurrentQuantity(requirement.getCurrentQuantity() + 1);
        if (requirement.getRequiredQuantity() != null
                && requirement.getCurrentQuantity() >= requirement.getRequiredQuantity()) {
            requirement.setFulfilled(true);
        }

        // Save requirement to persist currentQuantity, fulfilled, and lessons changes
        // NOTE: This is done BEFORE saving ExamQuestion to avoid cascade save duplicate
        examRequirementRepository.save(requirement);
        
        // Save ExamQuestion separately (NOT via cascade from Exam or Requirement)
        // This prevents duplicate saves when Exam or Requirement is saved later in the same transaction
        // The bidirectional relationship (examQuestion.exam and examQuestion.requirement) is already set
        ExamQuestion savedExamQuestion = examQuestionRepository.save(examQuestion);
        updateExamActivation(exam);
        return toResponse(savedExamQuestion);
    }

    @Override
    public ExamQuestionResponse update(Long id, ExamQuestionRequest request) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        if (!examQuestion.getExam().getId().equals(request.getExamId())) {
            throw new IllegalArgumentException("Không thể chuyển câu hỏi sang đề thi khác");
        }
        if (request.getExamRequirementId() != null
                && examQuestion.getRequirement() != null
                && !examQuestion.getRequirement().getId().equals(request.getExamRequirementId())) {
            throw new IllegalArgumentException("Không thể thay đổi yêu cầu đã gán cho câu hỏi. Hãy xóa và thêm lại.");
        }
        if (request.getQuestionId() != null
                && examQuestion.getQuestion() != null
                && !examQuestion.getQuestion().getQuestionId().equals(request.getQuestionId())) {
            throw new IllegalArgumentException("Không thể thay đổi câu hỏi nguồn. Hãy xóa và thêm lại.");
        }
        if (request.getQuestionText() != null && !request.getQuestionText().isBlank()) {
            examQuestion.setQuestionText(request.getQuestionText().trim());
        }
        if (request.getDisplayOrder() != null) {
            examQuestion.setDisplayOrder(request.getDisplayOrder());
        }
        if (request.getPoints() != null && request.getPoints() >= 0) {
            examQuestion.setPoints(request.getPoints());
        }
        ExamQuestion updatedExamQuestion = examQuestionRepository.save(examQuestion);
        return toResponse(updatedExamQuestion);
    }

    @Override
    public void delete(Long id) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        if (examQuestion.isDeleted()) {
            return;
        }
        examQuestion.setDeleted(true);
        ExamRequirement requirement = examQuestion.getRequirement();
        if (requirement != null && requirement.getCurrentQuantity() != null) {
            int updatedQuantity = Math.max(requirement.getCurrentQuantity() - 1, 0);
            requirement.setCurrentQuantity(updatedQuantity);
            if (requirement.getRequiredQuantity() != null && updatedQuantity < requirement.getRequiredQuantity()) {
                requirement.setFulfilled(false);
            }
            // Save requirement to persist currentQuantity and fulfilled changes
            examRequirementRepository.save(requirement);
        }
        examQuestionRepository.save(examQuestion);
        updateExamActivation(examQuestion.getExam());
    }

    @Override
    public ExamQuestionResponse restore(Long id) {
        ExamQuestion examQuestion = examQuestionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ExamQuestion not found with id: " + id));
        if (!examQuestion.isDeleted()) {
            throw new RuntimeException("ExamQuestion is not deleted");
        }
        examQuestion.setDeleted(false);
        ExamRequirement requirement = examQuestion.getRequirement();
        if (requirement != null) {
            requirement.setCurrentQuantity(requirement.getCurrentQuantity() + 1);
            if (requirement.getRequiredQuantity() != null
                    && requirement.getCurrentQuantity() >= requirement.getRequiredQuantity()) {
                requirement.setFulfilled(true);
            }
            // Save requirement to persist currentQuantity and fulfilled changes
            examRequirementRepository.save(requirement);
        }
        ExamQuestion restoredExamQuestion = examQuestionRepository.save(examQuestion);
        updateExamActivation(examQuestion.getExam());
        return toResponse(restoredExamQuestion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamQuestionResponse> findByExamId(Long examId) {
        return examQuestionRepository.findByExamId(examId).stream()
                .filter(examQuestion -> !examQuestion.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    private ExamQuestionResponse toResponse(ExamQuestion examQuestion) {
        QuestionEntity question = examQuestion.getQuestion();
        
        // Load options if question exists
        List<OptionResponse> options = new ArrayList<>();
        if (question != null && question.getQuestionId() != null) {
            List<QuestionOption> questionOptions = questionOptionRepository.findByQuestionQuestionId(question.getQuestionId());
            options = questionOptions.stream()
                    .map(QuestionOption::getOption)
                    .filter(opt -> opt != null && !opt.isDeleted())
                    .sorted((o1, o2) -> {
                        Integer index1 = o1.getOrderIndex() != null ? o1.getOrderIndex() : 0;
                        Integer index2 = o2.getOrderIndex() != null ? o2.getOrderIndex() : 0;
                        return index1.compareTo(index2);
                    })
                    .map(this::toOptionResponse)
                    .collect(Collectors.toList());
        }
        
        // Load skill info
        Long skillId = null;
        String skillName = null;
        if (question != null && question.getSkill() != null) {
            skillId = question.getSkill().getId();
            skillName = question.getSkill().getName();
        }
        
        // Load passage info
        Long passageId = null;
        String passageContent = null;
        if (question != null && question.getPassage() != null) {
            passageId = question.getPassage().getId();
            Passage passage = passageRepository.findById(passageId).orElse(null);
            if (passage != null && !passage.isDeleted()) {
                passageContent = passage.getContent();
            }
        }
        
        return ExamQuestionResponse.builder()
                .id(examQuestion.getId())
                .examId(examQuestion.getExam() != null ? examQuestion.getExam().getId() : null)
                .questionId(question != null ? question.getQuestionId() : null)
                .gradeId(resolveGradeId(examQuestion))
                .gradeName(resolveGradeName(examQuestion))
                .topicId(resolveTopicId(examQuestion))
                .topicName(resolveTopicName(examQuestion))
                .lessonId(resolveLessonId(examQuestion))
                .lessonName(resolveLessonName(examQuestion))
                .levelId(resolveLevelId(examQuestion))
                .levelName(resolveLevelName(examQuestion))
                .questionType(resolveQuestionType(examQuestion))
                .questionText(examQuestion.getQuestionText())
                .displayOrder(examQuestion.getDisplayOrder())
                .points(examQuestion.getPoints())
                .examRequirementId(examQuestion.getRequirement() != null ? examQuestion.getRequirement().getId() : null)
                .requiredQuantity(examQuestion.getRequirement() != null ? examQuestion.getRequirement().getRequiredQuantity() : null)
                .currentQuantity(examQuestion.getRequirement() != null ? examQuestion.getRequirement().getCurrentQuantity() : null)
                .remainingQuantity(calculateRemaining(
                        examQuestion.getRequirement() != null ? examQuestion.getRequirement().getRequiredQuantity() : null,
                        examQuestion.getRequirement() != null ? examQuestion.getRequirement().getCurrentQuantity() : null))
                .isDeleted(examQuestion.isDeleted())
                .isActive(examQuestion.isActive())
                .createdAt(examQuestion.getCreatedAt())
                .updatedAt(examQuestion.getUpdatedAt())
                .createdBy(examQuestion.getCreatedBy())
                .updatedBy(examQuestion.getUpdatedBy())
                .skillId(skillId)
                .skillName(skillName)
                .options(options)
                .passageId(passageId)
                .passageContent(passageContent)
                .build();
    }
    
    private OptionResponse toOptionResponse(OptionEntity option) {
        return OptionResponse.builder()
                .optionId(option.getOptionId())
                .optionText(option.getOptionText())
                .explanationOption(option.getExplanationOption())
                .isCorrect(option.getIsCorrect())
                .isDeleted(option.isDeleted())
                .isActive(option.isActive())
                .createdAt(option.getCreatedAt())
                .updatedAt(option.getUpdatedAt())
                .orderIndex(option.getOrderIndex())
                .build();
    }

    private Long resolveGradeId(ExamQuestion examQuestion) {
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getGrade() != null) {
            return examQuestion.getQuestion().getGrade().getGradeId();
        }
        if (examQuestion.getExam() != null && examQuestion.getExam().getGrade() != null) {
            return examQuestion.getExam().getGrade().getGradeId();
        }
        return null;
    }

    private String resolveGradeName(ExamQuestion examQuestion) {
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getGrade() != null) {
            return examQuestion.getQuestion().getGrade().getGradeName();
        }
        if (examQuestion.getExam() != null && examQuestion.getExam().getGrade() != null) {
            return examQuestion.getExam().getGrade().getGradeName();
        }
        return null;
    }

    private Long resolveTopicId(ExamQuestion examQuestion) {
        if (examQuestion.getRequirement() != null && examQuestion.getRequirement().getTopic() != null) {
            return examQuestion.getRequirement().getTopic().getId();
        }
        if (examQuestion.getQuestion() != null
                && examQuestion.getQuestion().getLesson() != null
                && examQuestion.getQuestion().getLesson().getTopic() != null) {
            return examQuestion.getQuestion().getLesson().getTopic().getId();
        }
        if (examQuestion.getExam() != null
                && examQuestion.getExam().getLesson() != null
                && examQuestion.getExam().getLesson().getTopic() != null) {
            return examQuestion.getExam().getLesson().getTopic().getId();
        }
        return null;
    }

    private String resolveTopicName(ExamQuestion examQuestion) {
        if (examQuestion.getRequirement() != null && examQuestion.getRequirement().getTopic() != null) {
            return examQuestion.getRequirement().getTopic().getTopicName();
        }
        if (examQuestion.getQuestion() != null
                && examQuestion.getQuestion().getLesson() != null
                && examQuestion.getQuestion().getLesson().getTopic() != null) {
            return examQuestion.getQuestion().getLesson().getTopic().getTopicName();
        }
        if (examQuestion.getExam() != null
                && examQuestion.getExam().getLesson() != null
                && examQuestion.getExam().getLesson().getTopic() != null) {
            return examQuestion.getExam().getLesson().getTopic().getTopicName();
        }
        return null;
    }

    private Long resolveLessonId(ExamQuestion examQuestion) {
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getLesson() != null) {
            return examQuestion.getQuestion().getLesson().getId();
        }
        if (examQuestion.getExam() != null && examQuestion.getExam().getLesson() != null) {
            return examQuestion.getExam().getLesson().getId();
        }
        return null;
    }

    private String resolveLessonName(ExamQuestion examQuestion) {
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getLesson() != null) {
            return examQuestion.getQuestion().getLesson().getLessonName();
        }
        if (examQuestion.getExam() != null && examQuestion.getExam().getLesson() != null) {
            return examQuestion.getExam().getLesson().getLessonName();
        }
        return null;
    }

    private Long resolveLevelId(ExamQuestion examQuestion) {
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getLevel() != null) {
            return examQuestion.getQuestion().getLevel().getId();
        }
        if (examQuestion.getRequirement() != null && examQuestion.getRequirement().getLevel() != null) {
            return examQuestion.getRequirement().getLevel().getId();
        }
        return null;
    }

    private String resolveLevelName(ExamQuestion examQuestion) {
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getLevel() != null) {
            return examQuestion.getQuestion().getLevel().getName();
        }
        if (examQuestion.getRequirement() != null && examQuestion.getRequirement().getLevel() != null) {
            return examQuestion.getRequirement().getLevel().getName();
        }
        return null;
    }

    private String resolveQuestionType(ExamQuestion examQuestion) {
        if (examQuestion.getRequirement() != null && examQuestion.getRequirement().getQuestionType() != null) {
            return examQuestion.getRequirement().getQuestionType().name();
        }
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getQuestionType() != null) {
            return examQuestion.getQuestion().getQuestionType().name();
        }
        return null;
    }

    private void validateQuestionMatchesRequirement(QuestionEntity question, ExamRequirement requirement, Long selectedLessonId) {
        if (requirement.getQuestionType() != null && question.getQuestionType() != null) {
            QuestionTypeEnums expectedType = requirement.getQuestionType();
            if (!expectedType.equals(question.getQuestionType())) {
                throw new IllegalArgumentException("Loại câu hỏi không khớp với yêu cầu của ma trận");
            }
        }

        if (requirement.getLevel() != null) {
            Long expectedLevelId = requirement.getLevel().getId();
            Long questionLevelId = question.getLevel() != null ? question.getLevel().getId() : null;
            if (!expectedLevelId.equals(questionLevelId)) {
                throw new IllegalArgumentException("Mức độ câu hỏi không khớp với yêu cầu của ma trận");
            }
        }

        Long questionTopicId = null;
        if (question.getLesson() != null && question.getLesson().getTopic() != null) {
            questionTopicId = question.getLesson().getTopic().getId();
        }

        List<Topic> detailTopics = requirement.getMatrixDetail() != null ? requirement.getMatrixDetail().getTopics() : null;
        final Long resolvedQuestionTopicId = questionTopicId;
        if (detailTopics != null && !detailTopics.isEmpty()) {
            boolean matches = resolvedQuestionTopicId != null && detailTopics.stream()
                    .anyMatch(topic -> topic != null && topic.getId() != null && topic.getId().equals(resolvedQuestionTopicId));
            if (!matches) {
                throw new IllegalArgumentException("Câu hỏi không thuộc các chủ đề đã được cấu hình trong ma trận");
            }
        } else if (requirement.getTopic() != null) {
            Long requirementTopicId = requirement.getTopic().getId();
            if (requirementTopicId != null && (resolvedQuestionTopicId == null || !requirementTopicId.equals(resolvedQuestionTopicId))) {
                throw new IllegalArgumentException("Câu hỏi không thuộc chủ đề đã được cấu hình trong ma trận");
            }
        }

        List<Lesson> requirementLessons = requirement.getLessons();
        if (requirementLessons != null && !requirementLessons.isEmpty()) {
            Long questionLessonId = question.getLesson() != null ? question.getLesson().getId() : null;
            boolean lessonMatches = questionLessonId != null && requirementLessons.stream()
                    .anyMatch(lesson -> lesson != null && lesson.getId() != null && lesson.getId().equals(questionLessonId));
            if (!lessonMatches) {
                throw new IllegalArgumentException("Câu hỏi không thuộc các bài học đã được cấu hình cho đề thi.");
            }
            if (selectedLessonId != null) {
                boolean selectedAllowed = requirementLessons.stream()
                        .anyMatch(lesson -> lesson != null && lesson.getId() != null && lesson.getId().equals(selectedLessonId));
                if (!selectedAllowed) {
                    throw new IllegalArgumentException("Bài học đã chọn không nằm trong phạm vi chủ đề được cấu hình cho đề thi.");
                }
            }
        }

        if (selectedLessonId != null) {
            Long questionLessonId = question.getLesson() != null ? question.getLesson().getId() : null;
            if (!selectedLessonId.equals(questionLessonId)) {
                throw new IllegalArgumentException("Câu hỏi không thuộc bài học đã chọn");
            }
        }

        if (requirement.getSkill() != null && question.getSkill() != null) {
            Long expectedSkillId = requirement.getSkill().getId();
            Long questionSkillId = question.getSkill().getId();
            if (!expectedSkillId.equals(questionSkillId)) {
                throw new IllegalArgumentException("Kỹ năng của câu hỏi không khớp với yêu cầu của ma trận");
            }
        }

        if (requirement.getExam() != null
                && requirement.getExam().getGrade() != null
                && question.getGrade() != null
                && !requirement.getExam().getGrade().getGradeId().equals(question.getGrade().getGradeId())) {
            throw new IllegalArgumentException("Khối lớp của câu hỏi không khớp với đề thi");
        }
    }

    private void updateExamActivation(Exam exam) {
        if (exam == null) {
            return;
        }
        boolean fulfilled = allRequirementsFulfilled(exam);
        exam.setActive(fulfilled);
        examRepository.save(exam);
    }

    private boolean allRequirementsFulfilled(Exam exam) {
        if (exam.getRequirements() == null || exam.getRequirements().isEmpty()) {
            return false;
        }
        return exam.getRequirements().stream()
                .filter(requirement -> !requirement.isDeleted())
                .allMatch(requirement -> {
                    Integer required = requirement.getRequiredQuantity();
                    Integer current = requirement.getCurrentQuantity();
                    if (required == null) {
                        return false;
                    }
                    int currentValue = current != null ? current : 0;
                    return currentValue >= required;
                });
    }

    private Integer calculateRemaining(Integer required, Integer current) {
        if (required == null) {
            return null;
        }
        int currentValue = current != null ? current : 0;
        int remaining = required - currentValue;
        return Math.max(remaining, 0);
    }
}

