package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamRequest;
import fpt.edugen_be.dto.request.ExamTopicSelectionRequest;
import fpt.edugen_be.dto.response.ExamQuestionResponse;
import fpt.edugen_be.dto.response.ExamRequirementResponse;
import fpt.edugen_be.dto.response.ExamResponse;
import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.entity.Classroom;
import fpt.edugen_be.entity.CurriculumSemester;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.entity.ExamQuestion;
import fpt.edugen_be.entity.ExamRequirement;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.entity.MatrixDetail;
import fpt.edugen_be.entity.Topic;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.repository.ClassroomRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.repository.CurriculumSemesterRepository;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.repository.ExamQuestionRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonPlanRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.service.ExamQuestionService;
import fpt.edugen_be.service.ExamService;
import fpt.edugen_be.dto.request.ExamQuestionRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class ExamServiceImpl implements ExamService {

    private final ExamRepository examRepository;
    private final MatrixRepository matrixRepository;
    private final GradeRepository gradeRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;
    private final LessonRepository lessonRepository;
    private final LessonPlanRepository lessonPlanRepository;
    private final ClassroomRepository classroomRepository;
    private final PasswordEncoder passwordEncoder;
    private final ExamQuestionService examQuestionService;
    private final ExamQuestionRepository examQuestionRepository;
    private final QuestionRepository questionRepository;

    private static final int DEFAULT_DURATION_MINUTES = 45;
    private static final int DEFAULT_TOTAL_POINTS = 10;

    @Override
    public List<ExamResponse> findAll() {
        return examRepository.findAll().stream()
                .filter(exam -> !exam.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public ExamResponse findById(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        return toResponse(exam);
    }

    @Override
    public ExamResponse create(ExamRequest request) {
        Exam exam = toEntity(request);
        Exam savedExam = examRepository.save(exam);
        return toResponse(savedExam);
    }

    @Override
    public ExamResponse update(Long id, ExamRequest request) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        updateEntity(request, exam);
        Map<Long, List<Long>> topicLessonSelections = buildTopicLessonSelections(request.getTopicSelections());
        Map<String, Long> skillLessonSelections = buildSkillLessonSelections(request.getTopicSelections());
        populateRequirementsFromMatrix(exam, exam.getMatrix(), topicLessonSelections, skillLessonSelections);
        Exam updatedExam = examRepository.save(exam);
        return toResponse(updatedExam);
    }

    @Override
    public void delete(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        exam.setDeleted(true);
        examRepository.save(exam);
    }

    @Override
    public ExamResponse restore(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found with id: " + id));
        if (!exam.isDeleted()) {
            throw new RuntimeException("Exam is not deleted");
        }
        exam.setDeleted(false);
        Exam restoredExam = examRepository.save(exam);
        return toResponse(restoredExam);
    }

    @Override
    public List<ExamResponse> findByMatrixId(Long matrixId) {
        return examRepository.findByMatrixId(matrixId).stream()
                .filter(exam -> !exam.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public ExamResponse createFromMatrix(ExamRequest request) {
        Matrix matrix = matrixRepository.findById(request.getMatrixId())
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));

        AssessmentType matrixType = matrix.getAssessmentType();
        if (matrixType == null) {
            throw new IllegalStateException("Matrix is missing assessmentType. Please set it before creating exam.");
        }

        AssessmentType requestedType = null;
        if (request.getAssessmentType() != null && !request.getAssessmentType().isBlank()) {
            requestedType = AssessmentType.fromString(request.getAssessmentType());
        }
        if (requestedType != null && matrixType != requestedType) {
            throw new IllegalArgumentException("Ma trận đã chọn không cùng loại assessmentType với yêu cầu tạo đề thi.");
        }

        ensureMatrixHasConfiguredDetails(matrix);

        Map<Long, List<Long>> topicLessonSelections = buildTopicLessonSelections(request.getTopicSelections());
        Map<String, Long> skillLessonSelections = buildSkillLessonSelections(request.getTopicSelections());

        Exam exam = buildExamFromMatrix(matrix, request);
        exam.setActive(false); // Draft until questions are manually curated
        exam.getExamQuestions().clear();
        populateRequirementsFromMatrix(exam, matrix, topicLessonSelections, skillLessonSelections);

        // Save exam first to get ID
        Exam saved = examRepository.save(exam);
        
        // Auto-map exam with classrooms based on grade if no specific classroom is selected
        // Must be called AFTER save to ensure exam has ID for ManyToMany relationship
        mapExamToClassrooms(saved, request.getClassroomId());

        // Save again to persist ManyToMany relationship
        saved = examRepository.save(saved);

        // Auto-create ExamQuestions from selectedQuestionIds if provided
        if (request.getTopicSelections() != null && !request.getTopicSelections().isEmpty()) {
            createExamQuestionsFromSelections(saved, request.getTopicSelections(), matrix);
        }
        
        return toResponse(saved);
    }

    // Mapping methods
    private Exam toEntity(ExamRequest request) {
        Matrix matrix = matrixRepository.findById(request.getMatrixId())
                .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));
        return buildExamFromMatrix(matrix, request);
    }

    private Exam buildExamFromMatrix(Matrix matrix, ExamRequest request) {
        Grade grade = resolveGrade(matrix, request.getGradeId());
        CurriculumSemester curriculumSemester = resolveCurriculumSemester(request.getCurriculumSemesterId());
        // Note: lesson is not set here because each skill can have its own lesson
        // Lessons are stored in ExamRequirement.lessons instead
        Lesson lesson = null; // Don't set exam.lesson when creating from matrix with multiple skills
        LessonPlan lessonPlan = resolveLessonPlan(request.getLessonPlanId());
        Classroom classroom = resolveClassroom(request.getClassroomId());

        if (classroom != null && classroom.getGrade() != null && grade == null) {
            grade = classroom.getGrade();
        }

        String name = resolveExamName(matrix, request.getName());
        String description = request.getDescription();
        Integer duration = resolveDuration(request.getDurationMinutes());
        Integer totalPoints = resolveTotalPoints(matrix.getTotalQuestions());
        boolean alwaysOpen = resolveAlwaysOpen(request.getAlwaysOpen(), request.getStartTime(), request.getEndTime());
        LocalDateTime startTime = resolveStartTime(request.getStartTime(), alwaysOpen);
        LocalDateTime endTime = resolveEndTime(request.getEndTime(), alwaysOpen);

        Exam exam = Exam.builder()
                .matrix(matrix)
                .grade(grade)
                .curriculumSemester(curriculumSemester)
                .lesson(lesson)
                .lessonPlan(lessonPlan)
                .classroom(classroom)
                .name(name)
                .description(description)
                .durationMinutes(duration)
                .totalPoints(totalPoints)
                .password(resolvePassword(request.getPassword()))
                .alwaysOpen(alwaysOpen)
                .startTime(startTime)
                .endTime(endTime)
                .allowReviewAnswers(Boolean.TRUE.equals(request.getAllowReviewAnswers()))
                .allowInstantResult(Boolean.TRUE.equals(request.getAllowInstantResult()))
                .showScoreDuringExam(Boolean.TRUE.equals(request.getShowScoreDuringExam()))
                .maxAttempts(request.getMaxAttempts())
                .build();

        exam.setDeleted(false);
        exam.setActive(false);
        exam.setExamQuestions(new ArrayList<>());
        exam.setRequirements(new ArrayList<>());
        return exam;
    }

    private void ensureMatrixHasConfiguredDetails(Matrix matrix) {
        boolean hasDetail = matrix.getDetails().stream()
                .filter(detail -> !detail.isDeleted())
                .anyMatch(detail -> detail.getQuantity() != null && detail.getQuantity() > 0);
        if (!hasDetail) {
            throw new IllegalStateException("Matrix has no question quantities configured.");
        }
    }

    private Map<Long, List<Long>> buildTopicLessonSelections(List<ExamTopicSelectionRequest> selections) {
        if (selections == null || selections.isEmpty()) {
            return Map.of();
        }
        Map<Long, List<Long>> result = new HashMap<>();
        for (ExamTopicSelectionRequest selection : selections) {
            if (selection == null || selection.getTopicId() == null) {
                continue;
            }
            LinkedHashSet<Long> lessonIdSet = new LinkedHashSet<>();
            
            // Add lessonId if present (single lesson for skill-based selection)
            if (selection.getLessonId() != null) {
                lessonIdSet.add(selection.getLessonId());
            }
            
            // Add lessonIds if present (multiple lessons)
            if (selection.getLessonIds() != null) {
                lessonIdSet.addAll(selection.getLessonIds().stream()
                        .filter(Objects::nonNull)
                        .collect(Collectors.toList()));
            }
            
            if (!lessonIdSet.isEmpty()) {
                result.put(selection.getTopicId(), new ArrayList<>(lessonIdSet));
            }
        }
        return result;
    }
    
    // Map to store lessonId by (topicId, skillId) for skill-based lesson selection
    private Map<String, Long> buildSkillLessonSelections(List<ExamTopicSelectionRequest> selections) {
        if (selections == null || selections.isEmpty()) {
            return Map.of();
        }
        Map<String, Long> result = new HashMap<>();
        for (ExamTopicSelectionRequest selection : selections) {
            if (selection == null || selection.getTopicId() == null || selection.getSkillId() == null) {
                continue;
            }
            // Use lessonId (single lesson for skill-based selection)
            if (selection.getLessonId() != null) {
                String key = selection.getTopicId() + "_" + selection.getSkillId();
                result.put(key, selection.getLessonId());
            }
        }
        return result;
    }

    private Grade resolveGrade(Matrix matrix, Long gradeId) {
        if (gradeId != null) {
            return gradeRepository.findById(gradeId)
                    .orElseThrow(() -> new RuntimeException("Grade not found with id: " + gradeId));
        }
        return matrix.getGrade();
    }

    private CurriculumSemester resolveCurriculumSemester(Long curriculumSemesterId) {
        if (curriculumSemesterId == null) {
            return null;
        }
        return curriculumSemesterRepository.findByIdAndIsDeletedFalse(curriculumSemesterId)
                .orElseThrow(() -> new RuntimeException("CurriculumSemester not found with id: " + curriculumSemesterId));
    }

    private Lesson resolveLesson(Long lessonId) {
        if (lessonId == null) {
            return null;
        }
        return lessonRepository.findById(lessonId)
                .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + lessonId));
    }

    private LessonPlan resolveLessonPlan(Long lessonPlanId) {
        if (lessonPlanId == null) {
            return null;
        }
        return lessonPlanRepository.findById(lessonPlanId)
                .orElseThrow(() -> new RuntimeException("LessonPlan not found with id: " + lessonPlanId));
    }

    private Classroom resolveClassroom(Long classroomId) {
        if (classroomId == null) {
            return null;
        }
        return classroomRepository.findByIdAndIsDeletedFalse(classroomId)
                .orElseThrow(() -> new RuntimeException("Classroom not found with id: " + classroomId));
    }

    private String resolveExamName(Matrix matrix, String requestedName) {
        if (requestedName != null && !requestedName.isBlank()) {
            return requestedName;
        }
        String matrixName = matrix.getName() != null ? matrix.getName() : "Đề thi";
        String assessmentLabel = matrix.getAssessmentType() != null ? matrix.getAssessmentType().getDisplayName() : null;

        if (assessmentLabel != null && !assessmentLabel.isBlank()) {
            return String.format("Đề thi %s - %s", matrixName, assessmentLabel);
        }
        return String.format("Đề thi %s", matrixName);
    }

    private Integer resolveDuration(Integer requestedDuration) {
        if (requestedDuration != null && requestedDuration >= 1) {
            return requestedDuration;
        }
        return DEFAULT_DURATION_MINUTES;
    }

    private Integer resolveTotalPoints(Integer matrixTotalQuestions) {
        if (matrixTotalQuestions != null && matrixTotalQuestions > 0) {
            return matrixTotalQuestions;
        }
        return DEFAULT_TOTAL_POINTS;
    }

    private boolean resolveAlwaysOpen(Boolean requestedAlwaysOpen, LocalDateTime requestedStart, LocalDateTime requestedEnd) {
        if (requestedAlwaysOpen != null) {
            return requestedAlwaysOpen;
        }
        return requestedStart == null && requestedEnd == null;
    }

    private LocalDateTime resolveStartTime(LocalDateTime requestedStart, boolean alwaysOpen) {
        if (alwaysOpen) {
            return null;
        }
        return requestedStart;
    }

    private LocalDateTime resolveEndTime(LocalDateTime requestedEnd, boolean alwaysOpen) {
        if (alwaysOpen) {
            return null;
        }
        return requestedEnd;
    }

    private String resolvePassword(String password) {
        if (password == null || password.isBlank()) {
            return null;
        }
        return passwordEncoder.encode(password.trim());
    }

    private void populateRequirementsFromMatrix(Exam exam, Matrix matrix, Map<Long, List<Long>> topicLessonSelections, Map<String, Long> skillLessonSelections) {
        if (exam == null || matrix == null) {
            return;
        }

        if (exam.getRequirements() == null) {
            exam.setRequirements(new ArrayList<>());
        } else {
            exam.getRequirements().clear();
        }

        List<MatrixDetail> details = matrix.getDetails();
        if (details == null || details.isEmpty()) {
            return;
        }

        Map<Long, List<Long>> selections = topicLessonSelections == null ? Map.of() : topicLessonSelections;
        boolean hasTopicSelections = !selections.isEmpty();

        List<MatrixDetail> applicableDetails = details.stream()
                .filter(detail -> !detail.isDeleted())
                .filter(detail -> detail.getQuantity() != null && detail.getQuantity() > 0)
                .filter(detail -> detail.getAssessmentType() == null || detail.getAssessmentType() == matrix.getAssessmentType())
                .toList();

        List<ExamRequirement> requirements = new ArrayList<>();
        for (MatrixDetail detail : applicableDetails) {
            List<Topic> detailTopics = detail.getTopics() != null
                    ? detail.getTopics().stream()
                    .filter(Objects::nonNull)
                    .filter(topic -> !topic.isDeleted())
                    .toList()
                    : List.of();

            if (hasTopicSelections) {
                List<Topic> matchedTopics = detailTopics.stream()
                        .filter(topic -> topic != null && topic.getId() != null && selections.containsKey(topic.getId()))
                        .toList();
                if (matchedTopics.isEmpty()) {
                    continue;
                }
                for (Topic topic : matchedTopics) {
                    ExamRequirement requirement = buildRequirement(exam, detail, topic);
                    // Apply skill-based lesson selection if available
                    if (detail.getSkill() != null && skillLessonSelections != null) {
                        String skillKey = topic.getId() + "_" + detail.getSkill().getId();
                        Long skillLessonId = skillLessonSelections.get(skillKey);
                        if (skillLessonId != null) {
                            // Use single lessonId for this skill
                            List<Lesson> skillLesson = lessonRepository.findById(skillLessonId)
                                    .map(List::of)
                                    .orElse(List.of());
                            if (requirement.getLessons() == null) {
                                requirement.setLessons(new ArrayList<>());
                            } else {
                                requirement.getLessons().clear();
                            }
                            requirement.getLessons().addAll(skillLesson);
                        } else {
                            // Fallback to topic-based lesson selection
                            applySelectedLessons(requirement, selections.get(topic.getId()), topic);
                        }
                    } else {
                        // Fallback to topic-based lesson selection
                        applySelectedLessons(requirement, selections.get(topic.getId()), topic);
                    }
                    requirements.add(requirement);
                }
            } else {
                Topic primaryTopic = getPrimaryTopic(detail);
                ExamRequirement requirement = buildRequirement(exam, detail, primaryTopic);
                requirements.add(requirement);
            }
        }

        exam.getRequirements().addAll(requirements);
    }

    private ExamRequirement buildRequirement(Exam exam, MatrixDetail detail, Topic topic) {
        ExamRequirement requirement = ExamRequirement.builder()
                .exam(exam)
                .matrixDetail(detail)
                .topic(topic)
                .level(detail.getLevel())
                .questionType(detail.getQuestionType())
                .skill(detail.getSkill())
                .requiredQuantity(detail.getQuantity())
                .currentQuantity(0)
                .fulfilled(false)
                .build();
        requirement.setExamQuestions(new ArrayList<>());
        requirement.setLessons(new ArrayList<>());
        return requirement;
    }

    private void applySelectedLessons(ExamRequirement requirement, List<Long> lessonIds, Topic topic) {
        if (requirement == null) {
            return;
        }
        if (lessonIds == null || lessonIds.isEmpty()) {
            if (requirement.getLessons() != null) {
                requirement.getLessons().clear();
            }
            return;
        }
        List<Lesson> lessons = resolveLessonsForTopic(topic, lessonIds);
        if (requirement.getLessons() == null) {
            requirement.setLessons(new ArrayList<>());
        } else {
            requirement.getLessons().clear();
        }
        requirement.getLessons().addAll(lessons);
    }

    private List<Lesson> resolveLessonsForTopic(Topic topic, List<Long> lessonIds) {
        if (topic == null) {
            throw new IllegalArgumentException("Chủ đề không được để trống khi chọn bài học cho đề thi.");
        }
        if (lessonIds == null || lessonIds.isEmpty()) {
            return List.of();
        }
        LinkedHashSet<Long> uniqueIds = lessonIds.stream()
                .filter(Objects::nonNull)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        if (uniqueIds.isEmpty()) {
            return List.of();
        }
        List<Lesson> lessons = lessonRepository.findAllById(uniqueIds);
        if (lessons.size() != uniqueIds.size()) {
            throw new IllegalArgumentException("Một số bài học đã chọn không tồn tại hoặc đã bị xóa.");
        }
        for (Lesson lesson : lessons) {
            if (lesson.isDeleted()) {
                throw new IllegalArgumentException("Bài học đã bị xóa: " + lesson.getLessonName());
            }
            if (lesson.getTopic() == null || lesson.getTopic().getId() == null || !lesson.getTopic().getId().equals(topic.getId())) {
                throw new IllegalArgumentException("Bài học " + lesson.getLessonName() + " không thuộc chủ đề đã chọn.");
            }
        }
        Map<Long, Integer> orderMap = new HashMap<>();
        int index = 0;
        for (Long id : uniqueIds) {
            orderMap.put(id, index++);
        }
        lessons.sort(Comparator.comparing(lesson -> orderMap.getOrDefault(lesson.getId(), Integer.MAX_VALUE)));
        return lessons;
    }

    /**
     * Auto-create ExamQuestions from selectedQuestionIds in topicSelections
     */
    private void createExamQuestionsFromSelections(Exam exam, List<ExamTopicSelectionRequest> topicSelections, Matrix matrix) {
        if (exam == null || topicSelections == null || topicSelections.isEmpty() || matrix == null) {
            return;
        }

        log.info("🔨 createExamQuestionsFromSelections: Processing {} topic selections for examId: {}", 
                topicSelections.size(), exam.getId());

        // Track already processed questionIds to avoid duplicates
        java.util.Set<Long> processedQuestionIds = new java.util.HashSet<>();
        
        // Load existing ExamQuestions from DB to check duplicates in memory (important for same transaction)
        // This prevents creating duplicates when DB check doesn't see uncommitted data
        List<ExamQuestion> existingExamQuestions = examQuestionRepository.findByExamIdAndIsDeletedFalse(exam.getId());
        java.util.Set<Long> existingQuestionIds = existingExamQuestions.stream()
                .map(eq -> eq.getQuestion() != null ? eq.getQuestion().getQuestionId() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        
        log.info("  📊 Found {} existing ExamQuestions in DB for examId: {}", existingQuestionIds.size(), exam.getId());

        // Process each topic selection
        int selectionIndex = 0;
        for (ExamTopicSelectionRequest selection : topicSelections) {
            selectionIndex++;
            if (selection == null || selection.getSelectedQuestionIds() == null || selection.getSelectedQuestionIds().isEmpty()) {
                log.info("  ⚠️ Selection {}: Skipping (no questions selected)", selectionIndex);
                continue;
            }

            log.info("  📋 Selection {}: TopicId={}, SkillId={}, LessonId={}, Questions={}", 
                    selectionIndex, selection.getTopicId(), selection.getSkillId(), 
                    selection.getLessonId(), selection.getSelectedQuestionIds().size());

            // Find matching requirements for this topic and skill
            List<ExamRequirement> matchingRequirements = exam.getRequirements().stream()
                    .filter(req -> req.getTopic() != null && req.getTopic().getId() != null 
                            && req.getTopic().getId().equals(selection.getTopicId()))
                    .filter(req -> selection.getSkillId() == null 
                            || (req.getSkill() != null && req.getSkill().getId() != null 
                            && req.getSkill().getId().equals(selection.getSkillId())))
                    .toList();

            if (matchingRequirements.isEmpty()) {
                log.warn("    ❌ No matching requirement found for topicId: {}, skillId: {}", 
                        selection.getTopicId(), selection.getSkillId());
                continue;
            }

            log.info("    ✅ Found {} matching requirements", matchingRequirements.size());

            // Create ExamQuestion for each selected question (deduplicate within selection)
            java.util.Set<Long> uniqueQuestionIds = new java.util.LinkedHashSet<>(selection.getSelectedQuestionIds());
            int duplicatesInSelection = selection.getSelectedQuestionIds().size() - uniqueQuestionIds.size();
            if (duplicatesInSelection > 0) {
                log.warn("    ⚠️ Found {} duplicates within this selection!", duplicatesInSelection);
            }
            
            log.info("    📌 Processing {} unique questions (original: {})", 
                    uniqueQuestionIds.size(), selection.getSelectedQuestionIds().size());

            int questionIndex = 0;
            for (Long questionId : uniqueQuestionIds) {
                questionIndex++;
                if (questionId == null) {
                    log.warn("      ⚠️ Question {}: NULL questionId, skipping", questionIndex);
                    continue;
                }

                // Skip if this questionId has already been processed in this method call
                if (processedQuestionIds.contains(questionId)) {
                    log.warn("      ⚠️ Question {} (ID={}): DUPLICATE ACROSS SELECTIONS (in-memory), skipping", 
                            questionIndex, questionId);
                    continue;
                }
                
                // Skip if this questionId already exists in DB (check in memory to handle same transaction)
                if (existingQuestionIds.contains(questionId)) {
                    processedQuestionIds.add(questionId);
                    log.warn("      ⚠️ Question {} (ID={}): Already exists in DB, skipping", 
                            questionIndex, questionId);
                    continue;
                }

                // Find the best matching requirement based on question's level and questionType
                ExamRequirement targetRequirement = findBestMatchingRequirement(
                        matchingRequirements, questionId, selection.getTopicId(), selection.getSkillId());
                
                if (targetRequirement == null) {
                    log.warn("No matching requirement found for questionId: {}, topicId: {}, skillId: {}", 
                            questionId, selection.getTopicId(), selection.getSkillId());
                    continue;
                }

                try {
                    ExamQuestionRequest examQuestionRequest = ExamQuestionRequest.builder()
                            .examId(exam.getId())
                            .examRequirementId(targetRequirement.getId())
                            .questionId(questionId)
                            .lessonId(selection.getLessonId())
                            .build();

                    examQuestionService.create(examQuestionRequest);
                    processedQuestionIds.add(questionId); // Mark as processed
                    existingQuestionIds.add(questionId); // Also add to existing set to prevent duplicates in same transaction
                    log.info("      ✅ Question {} (ID={}): Successfully created ExamQuestion", 
                            questionIndex, questionId);
                } catch (Exception e) {
                    // If it's a duplicate error, mark as processed anyway to avoid retrying
                    if (e.getMessage() != null && e.getMessage().contains("đã tồn tại")) {
                        processedQuestionIds.add(questionId);
                        existingQuestionIds.add(questionId);
                        log.warn("      ⚠️ Question {} (ID={}): Already exists in DB, skipping", 
                                questionIndex, questionId);
                    } else {
                        log.error("      ❌ Question {} (ID={}): Failed to create - {}", 
                                questionIndex, questionId, e.getMessage());
                    }
                    // Continue with other questions even if one fails
                }
            }
        }
        
        log.info("📦 Finished processing: {} unique questions created/processed across {} selections", 
                processedQuestionIds.size(), topicSelections.size());
        
        // Verify final count - reload exam to get actual count from DB
        examRepository.flush(); // Ensure all ExamQuestions are flushed to DB
        long finalCount = examQuestionRepository.countByExamIdAndIsDeletedFalse(exam.getId());
        log.info("  ✅ Final verification: {} ExamQuestions in DB for examId: {}", finalCount, exam.getId());
        
        if (finalCount != processedQuestionIds.size()) {
            log.warn("  ⚠️ WARNING: Expected {} ExamQuestions but found {} in DB! Possible duplicates detected.", 
                    processedQuestionIds.size(), finalCount);
        }
    }

    /**
     * Find the best matching requirement for a question based on topic, skill, level, and questionType
     */
    private ExamRequirement findBestMatchingRequirement(
            List<ExamRequirement> matchingRequirements, 
            Long questionId, 
            Long topicId, 
            Long skillId) {
        if (matchingRequirements == null || matchingRequirements.isEmpty() || questionId == null) {
            return null;
        }

        // Load question to get its level and questionType
        QuestionEntity question = questionRepository.findById(questionId).orElse(null);
        if (question == null) {
            log.warn("Question not found with id: {}", questionId);
            return matchingRequirements.get(0); // Fallback to first requirement
        }

        // Try to find exact match by level and questionType
        for (ExamRequirement req : matchingRequirements) {
            boolean levelMatches = req.getLevel() != null && question.getLevel() != null
                    && req.getLevel().getId().equals(question.getLevel().getId());
            boolean questionTypeMatches = req.getQuestionType() != null && question.getQuestionType() != null
                    && req.getQuestionType().equals(question.getQuestionType());
            
            if (levelMatches && questionTypeMatches) {
                log.debug("Found exact match requirement {} for question {} (level: {}, type: {})", 
                        req.getId(), questionId, req.getLevel().getId(), req.getQuestionType());
                return req;
            }
        }

        // Fallback: try to match by level only
        for (ExamRequirement req : matchingRequirements) {
            boolean levelMatches = req.getLevel() != null && question.getLevel() != null
                    && req.getLevel().getId().equals(question.getLevel().getId());
            if (levelMatches) {
                log.debug("Found level match requirement {} for question {} (level: {})", 
                        req.getId(), questionId, req.getLevel().getId());
                return req;
            }
        }

        // Fallback: try to match by questionType only
        for (ExamRequirement req : matchingRequirements) {
            boolean questionTypeMatches = req.getQuestionType() != null && question.getQuestionType() != null
                    && req.getQuestionType().equals(question.getQuestionType());
            if (questionTypeMatches) {
                log.debug("Found questionType match requirement {} for question {} (type: {})", 
                        req.getId(), questionId, req.getQuestionType());
                return req;
            }
        }

        // Final fallback: return first requirement
        log.warn("No exact match found for question {}, using first requirement {}", 
                questionId, matchingRequirements.get(0).getId());
        return matchingRequirements.get(0);
    }

    /**
     * Sync exam-classroom mapping for all exams that don't have specific classroom selected
     * This method can be called when new classrooms are created or when classroom grade is updated
     */
    @Override
    public void syncExamClassroomMappings() {
        log.info("Starting sync of exam-classroom mappings");
        List<Exam> exams = examRepository.findAll().stream()
                .filter(exam -> !exam.isDeleted() && exam.getGrade() != null)
                .toList();

        int syncedCount = 0;
        for (Exam exam : exams) {
            // Only sync exams that don't have specific classroom (classroom field is null)
            // These are exams that should be auto-mapped to all classrooms with same grade
            if (exam.getClassroom() == null && exam.getGrade() != null) {
                List<Classroom> classrooms = classroomRepository.findByGrade_GradeIdAndIsDeletedFalseAndIsActiveTrue(
                        exam.getGrade().getGradeId());
                
                if (exam.getClassrooms() == null) {
                    exam.setClassrooms(new ArrayList<>());
                } else {
                    exam.getClassrooms().clear();
                }
                exam.getClassrooms().addAll(classrooms);
                examRepository.save(exam);
                syncedCount++;
                log.debug("Synced exam {} with {} classrooms", exam.getId(), classrooms.size());
            }
        }
        log.info("Completed sync of exam-classroom mappings. Synced {} exams", syncedCount);
    }

    /**
     * Sync exam-classroom mapping for a specific grade
     * Called when a classroom is created or updated with a specific grade
     */
    @Override
    public void syncExamClassroomMappingsForGrade(Long gradeId) {
        if (gradeId == null) {
            return;
        }
        log.info("Syncing exam-classroom mappings for grade {}", gradeId);
        
        List<Exam> exams = examRepository.findAll().stream()
                .filter(exam -> !exam.isDeleted() 
                        && exam.getGrade() != null 
                        && exam.getGrade().getGradeId().equals(gradeId)
                        && exam.getClassroom() == null) // Only auto-mapped exams
                .toList();

        List<Classroom> classrooms = classroomRepository.findByGrade_GradeIdAndIsDeletedFalseAndIsActiveTrue(gradeId);

        for (Exam exam : exams) {
            if (exam.getClassrooms() == null) {
                exam.setClassrooms(new ArrayList<>());
            } else {
                exam.getClassrooms().clear();
            }
            exam.getClassrooms().addAll(classrooms);
            examRepository.save(exam);
            log.debug("Synced exam {} with {} classrooms for grade {}", exam.getId(), classrooms.size(), gradeId);
        }
        log.info("Synced {} exams for grade {}", exams.size(), gradeId);
    }

    /**
     * Auto-map exam with classrooms based on grade
     * If classroomId is provided, map only that classroom
     * If classroomId is null, map with all active classrooms that have the same grade as exam
     */
    private void mapExamToClassrooms(Exam exam, Long classroomId) {
        if (exam == null) {
            return;
        }

        if (exam.getClassrooms() == null) {
            exam.setClassrooms(new ArrayList<>());
        } else {
            exam.getClassrooms().clear();
        }

        if (classroomId != null) {
            // Map with specific classroom
            Classroom classroom = classroomRepository.findByIdAndIsDeletedFalse(classroomId)
                    .orElseThrow(() -> new RuntimeException("Classroom not found with id: " + classroomId));
            exam.getClassrooms().add(classroom);
            log.info("Mapped exam to specific classroom {}", classroomId);
        } else if (exam.getGrade() != null && exam.getGrade().getGradeId() != null) {
            // Auto-map with all active classrooms that have the same grade
            List<Classroom> classrooms = classroomRepository.findByGrade_GradeIdAndIsDeletedFalseAndIsActiveTrue(
                    exam.getGrade().getGradeId());
            exam.getClassrooms().addAll(classrooms);
            log.info("Auto-mapped exam to {} classrooms with grade {} (gradeId: {})", 
                    classrooms.size(), exam.getGrade().getGradeName(), exam.getGrade().getGradeId());
        } else {
            log.warn("Cannot auto-map exam to classrooms: exam has no grade or gradeId is null");
        }
    }

    private ExamRequirementResponse toRequirementResponse(ExamRequirement requirement) {
        if (requirement == null) {
            return null;
        }

        Topic primaryTopic = requirement.getTopic();
        if (primaryTopic == null && requirement.getMatrixDetail() != null) {
            primaryTopic = getPrimaryTopic(requirement.getMatrixDetail());
        }

        List<Lesson> selectedLessons = requirement.getLessons() == null
                ? List.of()
                : requirement.getLessons().stream()
                .filter(Objects::nonNull)
                .filter(lesson -> !lesson.isDeleted())
                .toList();

        return ExamRequirementResponse.builder()
                .id(requirement.getId())
                .examId(requirement.getExam() != null ? requirement.getExam().getId() : null)
                .matrixDetailId(requirement.getMatrixDetail() != null ? requirement.getMatrixDetail().getId() : null)
                .topicId(primaryTopic != null ? primaryTopic.getId() : null)
                .topicName(primaryTopic != null ? primaryTopic.getTopicName() : null)
                .levelId(requirement.getLevel() != null ? requirement.getLevel().getId() : null)
                .levelName(requirement.getLevel() != null ? requirement.getLevel().getName() : null)
                .questionType(requirement.getQuestionType() != null ? requirement.getQuestionType().name() : null)
                .skillId(requirement.getSkill() != null ? requirement.getSkill().getId() : null)
                .skillName(requirement.getSkill() != null ? requirement.getSkill().getDisplayName() : null)
                .requiredQuantity(requirement.getRequiredQuantity())
                .currentQuantity(requirement.getCurrentQuantity())
                .fulfilled(requirement.isFulfilled())
                .remainingQuantity(calculateRemaining(requirement.getRequiredQuantity(), requirement.getCurrentQuantity()))
                .lessonIds(selectedLessons.stream().map(Lesson::getId).toList())
                .lessonNames(selectedLessons.stream().map(Lesson::getLessonName).toList())
                .build();
    }

    private ExamResponse toResponse(Exam exam) {
        return ExamResponse.builder()
                .id(exam.getId())
                .matrix(buildMatrixResponse(exam.getMatrix()))
                .gradeId(exam.getGrade() != null ? exam.getGrade().getGradeId() : (exam.getMatrix() != null && exam.getMatrix().getGrade() != null ? exam.getMatrix().getGrade().getGradeId() : null))
                .curriculumSemesterId(exam.getCurriculumSemester() != null ? exam.getCurriculumSemester().getId() : null)
                .lessonId(exam.getLesson() != null ? exam.getLesson().getId() : null)
                .lessonPlanId(exam.getLessonPlan() != null ? exam.getLessonPlan().getId() : null)
                .name(exam.getName())
                .description(exam.getDescription())
                .durationMinutes(exam.getDurationMinutes())
                .totalPoints(exam.getTotalPoints())
                .password(exam.getPassword())
                .alwaysOpen(exam.getAlwaysOpen())
                .startTime(exam.getStartTime())
                .endTime(exam.getEndTime())
                .allowReviewAnswers(Boolean.TRUE.equals(exam.getAllowReviewAnswers()))
                .allowInstantResult(Boolean.TRUE.equals(exam.getAllowInstantResult()))
                .showScoreDuringExam(Boolean.TRUE.equals(exam.getShowScoreDuringExam()))
                .maxAttempts(exam.getMaxAttempts())
                .isDeleted(exam.isDeleted())
                .isActive(exam.isActive())
                .createdAt(exam.getCreatedAt())
                .updatedAt(exam.getUpdatedAt())
                .createdBy(exam.getCreatedBy())
                .updatedBy(exam.getUpdatedBy())
                .requirements(exam.getRequirements() != null
                        ? exam.getRequirements().stream()
                        .map(this::toRequirementResponse)
                        .toList()
                        : List.of())
                .examQuestions(exam.getExamQuestions() != null
                        ? exam.getExamQuestions().stream()
                        .filter(examQuestion -> !examQuestion.isDeleted())
                        .map(this::toExamQuestionResponse)
                        .toList()
                        : List.of())
                .build();
    }

    private Topic getPrimaryTopic(MatrixDetail detail) {
        if (detail == null || detail.getTopics() == null || detail.getTopics().isEmpty()) {
            return null;
        }
        return detail.getTopics().get(0);
    }

    private String buildTopicNames(MatrixDetail detail) {
        if (detail == null || detail.getTopics() == null || detail.getTopics().isEmpty()) {
            return null;
        }
        return detail.getTopics().stream()
                .map(Topic::getTopicName)
                .collect(Collectors.joining(", "));
    }

    private MatrixResponse buildMatrixResponse(Matrix matrix) {
        if (matrix == null) {
            return null;
        }

        return MatrixResponse.builder()
                .id(matrix.getId())
                .gradeId(matrix.getGrade() != null ? matrix.getGrade().getGradeId() : null)
                .gradeName(matrix.getGrade() != null ? matrix.getGrade().getGradeName() : null)
                .name(matrix.getName())
                .assessmentType(matrix.getAssessmentType() != null ? matrix.getAssessmentType().name() : null)
                .assessmentTypeLabel(matrix.getAssessmentType() != null ? matrix.getAssessmentType().getDisplayName() : null)
                .totalQuestions(matrix.getTotalQuestions())
                .details(matrix.getDetails().stream()
                        .filter(detail -> !detail.isDeleted())
                        .filter(detail -> detail.getAssessmentType() == null || detail.getAssessmentType() == matrix.getAssessmentType())
                        .map(this::toDetailResponse)
                        .toList())
                .isDeleted(matrix.isDeleted())
                .isActive(matrix.isActive())
                .createdAt(matrix.getCreatedAt())
                .updatedAt(matrix.getUpdatedAt())
                .build();
    }

    private MatrixDetailResponse toDetailResponse(MatrixDetail detail) {
        return MatrixDetailResponse.builder()
                .id(detail.getId())
                .matrixId(detail.getMatrix() != null ? detail.getMatrix().getId() : null)
                .matrixName(detail.getMatrix() != null ? detail.getMatrix().getName() : null)
                .topics(detail.getTopics() != null
                        ? detail.getTopics().stream()
                        .map(this::toTopicInfo)
                        .toList()
                        : List.of())
                .levelId(detail.getLevel() != null ? detail.getLevel().getId() : null)
                .levelName(detail.getLevel() != null ? detail.getLevel().getName() : null)
                .questionTypeId(detail.getQuestionType() != null ? detail.getQuestionType().getId() : null)
                .questionType(detail.getQuestionType() != null ? detail.getQuestionType().name() : null)
                .questionTypeName(detail.getQuestionType() != null ? detail.getQuestionType().getDisplayName() : null)
                .skillId(detail.getSkill() != null ? detail.getSkill().getId() : null)
                .skillName(detail.getSkill() != null ? detail.getSkill().getDisplayName() : null)
                .quantity(detail.getQuantity())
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

    private void updateEntity(ExamRequest request, Exam exam) {
        if (request.getMatrixId() != null) {
            Matrix matrix = matrixRepository.findById(request.getMatrixId())
                    .orElseThrow(() -> new RuntimeException("Matrix not found with id: " + request.getMatrixId()));
            exam.setMatrix(matrix);
        }
        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> new RuntimeException("Grade not found with id: " + request.getGradeId()));
            exam.setGrade(grade);
        }
        if (request.getCurriculumSemesterId() != null) {
            CurriculumSemester curriculumSemester = curriculumSemesterRepository.findByIdAndIsDeletedFalse(request.getCurriculumSemesterId())
                    .orElseThrow(() -> new RuntimeException("CurriculumSemester not found with id: " + request.getCurriculumSemesterId()));
            exam.setCurriculumSemester(curriculumSemester);
        }
        // Note: lessonId in ExamRequest is not used when creating from matrix
        // because each skill can have its own lesson stored in ExamRequirement.lessons
        // Only set exam.lesson if explicitly provided (for backward compatibility or special cases)
        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + request.getLessonId()));
            exam.setLesson(lesson);
        } else {
            // Clear exam.lesson if not provided (lessons are stored per requirement)
            exam.setLesson(null);
        }
        if (request.getLessonPlanId() != null) {
            LessonPlan lessonPlan = lessonPlanRepository.findById(request.getLessonPlanId())
                    .orElseThrow(() -> new RuntimeException("LessonPlan not found with id: " + request.getLessonPlanId()));
            exam.setLessonPlan(lessonPlan);
        }
        if (request.getClassroomId() != null) {
            Classroom classroom = classroomRepository.findByIdAndIsDeletedFalse(request.getClassroomId())
                    .orElseThrow(() -> new RuntimeException("Classroom not found with id: " + request.getClassroomId()));
            exam.setClassroom(classroom);
            if (classroom.getGrade() != null && exam.getGrade() == null) {
                exam.setGrade(classroom.getGrade());
            }
        }
        if (request.getName() != null && !request.getName().isBlank()) {
            exam.setName(request.getName());
        }
        if (request.getDescription() != null) {
            exam.setDescription(request.getDescription());
        }
        if (request.getDurationMinutes() != null && request.getDurationMinutes() > 0) {
            exam.setDurationMinutes(request.getDurationMinutes());
        }
        if (exam.getMatrix() != null) {
            exam.setTotalPoints(resolveTotalPoints(exam.getMatrix().getTotalQuestions()));
        }
        if (request.getPassword() != null) {
            exam.setPassword(resolvePassword(request.getPassword()));
        }
        if (request.getAlwaysOpen() != null || request.getStartTime() != null || request.getEndTime() != null) {
            boolean alwaysOpen = resolveAlwaysOpen(request.getAlwaysOpen(), request.getStartTime(), request.getEndTime());
            exam.setAlwaysOpen(alwaysOpen);
            exam.setStartTime(resolveStartTime(request.getStartTime(), alwaysOpen));
            exam.setEndTime(resolveEndTime(request.getEndTime(), alwaysOpen));
        }
        if (request.getAllowReviewAnswers() != null) {
            exam.setAllowReviewAnswers(Boolean.TRUE.equals(request.getAllowReviewAnswers()));
        }
        if (request.getAllowInstantResult() != null) {
            exam.setAllowInstantResult(Boolean.TRUE.equals(request.getAllowInstantResult()));
        }
        if (request.getShowScoreDuringExam() != null) {
            exam.setShowScoreDuringExam(Boolean.TRUE.equals(request.getShowScoreDuringExam()));
        }
        if (request.getMaxAttempts() != null) {
            exam.setMaxAttempts(request.getMaxAttempts());
        }
    }

    private ExamQuestionResponse toExamQuestionResponse(ExamQuestion examQuestion) {
        if (examQuestion == null) {
            return null;
        }

        ExamRequirement requirement = examQuestion.getRequirement();
        Exam exam = examQuestion.getExam();
        var question = examQuestion.getQuestion();

        Long gradeId = null;
        String gradeName = null;
        if (question != null && question.getGrade() != null) {
            gradeId = question.getGrade().getGradeId();
            gradeName = question.getGrade().getGradeName();
        } else if (exam != null && exam.getGrade() != null) {
            gradeId = exam.getGrade().getGradeId();
            gradeName = exam.getGrade().getGradeName();
        }

        Long lessonId = null;
        String lessonName = null;
        if (question != null && question.getLesson() != null) {
            lessonId = question.getLesson().getId();
            lessonName = question.getLesson().getLessonName();
        } else if (exam != null && exam.getLesson() != null) {
            lessonId = exam.getLesson().getId();
            lessonName = exam.getLesson().getLessonName();
        }

        Long topicId = null;
        String topicName = null;
        if (requirement != null && requirement.getTopic() != null) {
            topicId = requirement.getTopic().getId();
            topicName = requirement.getTopic().getTopicName();
        } else if (question != null
                && question.getLesson() != null
                && question.getLesson().getTopic() != null) {
            topicId = question.getLesson().getTopic().getId();
            topicName = question.getLesson().getTopic().getTopicName();
        } else if (exam != null
                && exam.getLesson() != null
                && exam.getLesson().getTopic() != null) {
            topicId = exam.getLesson().getTopic().getId();
            topicName = exam.getLesson().getTopic().getTopicName();
        }

        Long levelId = null;
        String levelName = null;
        if (question != null && question.getLevel() != null) {
            levelId = question.getLevel().getId();
            levelName = question.getLevel().getName();
        } else if (requirement != null && requirement.getLevel() != null) {
            levelId = requirement.getLevel().getId();
            levelName = requirement.getLevel().getName();
        }

        Integer requiredQuantity = requirement != null ? requirement.getRequiredQuantity() : null;
        Integer currentQuantity = requirement != null ? requirement.getCurrentQuantity() : null;

        return ExamQuestionResponse.builder()
                .id(examQuestion.getId())
                .examId(exam != null ? exam.getId() : null)
                .questionId(question != null ? question.getQuestionId() : null)
                .gradeId(gradeId)
                .gradeName(gradeName)
                .topicId(topicId)
                .topicName(topicName)
                .lessonId(lessonId)
                .lessonName(lessonName)
                .levelId(levelId)
                .levelName(levelName)
                .questionType(resolveQuestionType(examQuestion, requirement))
                .questionText(examQuestion.getQuestionText())
                .displayOrder(examQuestion.getDisplayOrder())
                .points(examQuestion.getPoints())
                .examRequirementId(requirement != null ? requirement.getId() : null)
                .requiredQuantity(requiredQuantity)
                .currentQuantity(currentQuantity)
                .remainingQuantity(calculateRemaining(requiredQuantity, currentQuantity))
                .isDeleted(examQuestion.isDeleted())
                .isActive(examQuestion.isActive())
                .createdAt(examQuestion.getCreatedAt())
                .updatedAt(examQuestion.getUpdatedAt())
                .createdBy(examQuestion.getCreatedBy())
                .updatedBy(examQuestion.getUpdatedBy())
                .build();
    }

    private String resolveQuestionType(ExamQuestion examQuestion, ExamRequirement requirement) {
        if (requirement != null && requirement.getQuestionType() != null) {
            return requirement.getQuestionType().name();
        }
        if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getQuestionType() != null) {
            return examQuestion.getQuestion().getQuestionType().name();
        }
        return null;
    }

    private Integer calculateRemaining(Integer required, Integer current) {
        if (required == null) {
            return null;
        }
        int currentValue = current != null ? current : 0;
        int remaining = required - currentValue;
        return Math.max(remaining, 0);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean verifyPassword(Long examId, String password) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đề thi với ID: " + examId));

        // If exam doesn't have password set, return true (no password required)
        if (exam.getPassword() == null || exam.getPassword().isBlank()) {
            return true;
        }

        // If exam has password, MUST verify it (regardless of alwaysOpen)
        // If no password provided, return false
        if (password == null || password.isBlank()) {
            return false;
        }

        // Verify password using PasswordEncoder
        return passwordEncoder.matches(password, exam.getPassword());
    }
}
