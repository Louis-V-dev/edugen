package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamRequest;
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
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.repository.ClassroomRepository;
import fpt.edugen_be.repository.CurriculumSemesterRepository;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonPlanRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.service.ExamService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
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
        populateRequirementsFromMatrix(exam, exam.getMatrix());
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

        ensureMatrixHasConfiguredDetails(matrix);

        Exam exam = buildExamFromMatrix(matrix, request);
        exam.setActive(false); // Draft until questions are manually curated
        exam.getExamQuestions().clear();
        populateRequirementsFromMatrix(exam, matrix);

        Exam saved = examRepository.save(exam);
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
        Lesson lesson = resolveLesson(request.getLessonId());
        LessonPlan lessonPlan = resolveLessonPlan(request.getLessonPlanId());
        Classroom classroom = resolveClassroom(request.getClassroomId());

        if (classroom != null && classroom.getGrade() != null && grade == null) {
            grade = classroom.getGrade();
        }

        String name = resolveExamName(matrix, request.getName());
        String description = request.getDescription();
        Integer duration = resolveDuration(request.getDurationMinutes());
        Integer totalPoints = resolveTotalPoints(request.getTotalPoints(), matrix.getTotalQuestions());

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

    private Integer resolveTotalPoints(Integer requestedPoints, Integer matrixTotalQuestions) {
        if (requestedPoints != null && requestedPoints >= 0) {
            return requestedPoints;
        }
        if (matrixTotalQuestions != null && matrixTotalQuestions > 0) {
            return matrixTotalQuestions;
        }
        return DEFAULT_TOTAL_POINTS;
    }

    private void populateRequirementsFromMatrix(Exam exam, Matrix matrix) {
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

        List<MatrixDetail> applicableDetails = details.stream()
                .filter(detail -> !detail.isDeleted())
                .filter(detail -> detail.getQuantity() != null && detail.getQuantity() > 0)
                .filter(detail -> detail.getAssessmentType() == null || detail.getAssessmentType() == matrix.getAssessmentType())
                .toList();

        List<ExamRequirement> requirements = new ArrayList<>();
        for (MatrixDetail detail : applicableDetails) {
            Topic primaryTopic = getPrimaryTopic(detail);
            ExamRequirement requirement = ExamRequirement.builder()
                    .exam(exam)
                    .matrixDetail(detail)
                    .topic(primaryTopic)
                    .level(detail.getLevel())
                    .questionType(detail.getQuestionType())
                    .skill(detail.getSkill())
                    .requiredQuantity(detail.getQuantity())
                    .currentQuantity(0)
                    .fulfilled(false)
                    .build();
            requirements.add(requirement);
        }

        exam.getRequirements().addAll(requirements);
    }

    private ExamRequirementResponse toRequirementResponse(ExamRequirement requirement) {
        if (requirement == null) {
            return null;
        }

        Topic primaryTopic = requirement.getTopic();
        if (primaryTopic == null && requirement.getMatrixDetail() != null) {
            primaryTopic = getPrimaryTopic(requirement.getMatrixDetail());
        }

        return ExamRequirementResponse.builder()
                .id(requirement.getId())
                .examId(requirement.getExam() != null ? requirement.getExam().getId() : null)
                .matrixDetailId(requirement.getMatrixDetail() != null ? requirement.getMatrixDetail().getId() : null)
                .topicId(primaryTopic != null ? primaryTopic.getId() : null)
                .topicName(buildTopicNames(requirement.getMatrixDetail()))
                .levelId(requirement.getLevel() != null ? requirement.getLevel().getId() : null)
                .levelName(requirement.getLevel() != null ? requirement.getLevel().getName() : null)
                .questionType(requirement.getQuestionType() != null ? requirement.getQuestionType().name() : null)
                .skillId(requirement.getSkill() != null ? requirement.getSkill().getId() : null)
                .skillName(requirement.getSkill() != null ? requirement.getSkill().getDisplayName() : null)
                .requiredQuantity(requirement.getRequiredQuantity())
                .currentQuantity(requirement.getCurrentQuantity())
                .fulfilled(requirement.isFulfilled())
                .remainingQuantity(calculateRemaining(requirement.getRequiredQuantity(), requirement.getCurrentQuantity()))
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
                        .map(topic -> MatrixDetailResponse.TopicInfo.builder()
                                .topicId(topic.getId())
                                .topicName(topic.getTopicName())
                                .build())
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
        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + request.getLessonId()));
            exam.setLesson(lesson);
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
        if (request.getTotalPoints() != null && request.getTotalPoints() >= 0) {
            exam.setTotalPoints(request.getTotalPoints());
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
}
