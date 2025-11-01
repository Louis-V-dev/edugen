package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.LessonPlanActivityRequest;
import fpt.edugen_be.dto.request.LessonPlanAssessmentRequest;
import fpt.edugen_be.dto.request.LessonPlanRequest;
import fpt.edugen_be.dto.response.LessonPlanActivityResponse;
import fpt.edugen_be.dto.response.LessonPlanAssessmentResponse;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.dto.response.PaginatedResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.entity.LessonPlanActivity;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.LessonActivityType;
import fpt.edugen_be.enums.LessonPlanStatus;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonPlanRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.specification.LessonPlanSpecification;
import fpt.edugen_be.service.LessonPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class LessonPlanServiceImpl implements LessonPlanService {

    private final LessonPlanRepository lessonPlanRepository;
    private final GradeRepository gradeRepository;
    private final LessonRepository lessonRepository;

    @Override
    @Transactional(readOnly = true)
    public PaginatedResponse<LessonPlanResponse> search(int page, int limit, String grade, String status) {
        int safePage = Math.max(page, 1);
        int safeLimit = Math.max(limit, 1);

        Specification<LessonPlan> specification = Specification.allOf(LessonPlanSpecification.notDeleted());

        if (grade != null && !grade.isBlank()) {
            specification = specification.and(resolveGradeSpecification(grade.trim()));
        }

        if (status != null && !status.isBlank()) {
            specification = specification.and(LessonPlanSpecification.hasStatus(parseStatus(status)));
        }

        PageRequest pageRequest = PageRequest.of(safePage - 1, safeLimit, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<LessonPlan> result = lessonPlanRepository.findAll(specification, pageRequest);

        List<LessonPlanResponse> data = result.getContent()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return PaginatedResponse.<LessonPlanResponse>builder()
                .data(data)
                .total(result.getTotalElements())
                .page(safePage)
                .limit(safeLimit)
                .totalPages(result.getTotalPages())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public LessonPlanResponse findById(Long id) {
        LessonPlan lessonPlan = lessonPlanRepository.findById(id)
                .filter(lp -> !Boolean.TRUE.equals(lp.getIsDeleted()))
                .orElseThrow(() -> new RuntimeException("Lesson plan not found with id: " + id));
        return toResponse(lessonPlan);
    }

    @Override
    public LessonPlanResponse create(LessonPlanRequest request) {
        LessonPlan lessonPlan = new LessonPlan();
        ensureCollectionsInitialized(lessonPlan);
        mapToEntity(request, lessonPlan, true);
        LessonPlan saved = lessonPlanRepository.save(lessonPlan);
        return toResponse(saved);
    }

    @Override
    public LessonPlanResponse update(Long id, LessonPlanRequest request) {
        LessonPlan existing = lessonPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson plan not found with id: " + id));

        if (Boolean.TRUE.equals(existing.getIsDeleted())) {
            throw new RuntimeException("Lesson plan is deleted and cannot be updated");
        }

        ensureCollectionsInitialized(existing);
        mapToEntity(request, existing, false);
        LessonPlan updated = lessonPlanRepository.save(existing);
        return toResponse(updated);
    }

    @Override
    public void delete(Long id) {
        LessonPlan lessonPlan = lessonPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson plan not found with id: " + id));
        if (!Boolean.TRUE.equals(lessonPlan.getIsDeleted())) {
            lessonPlan.setIsDeleted(true);
            lessonPlanRepository.save(lessonPlan);
        }
    }

    @Override
    public LessonPlanResponse restore(Long id) {
        LessonPlan lessonPlan = lessonPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson plan not found with id: " + id));
        if (!Boolean.TRUE.equals(lessonPlan.getIsDeleted())) {
            throw new RuntimeException("Lesson plan is not deleted");
        }
        lessonPlan.setIsDeleted(false);
        LessonPlan restored = lessonPlanRepository.save(lessonPlan);
        return toResponse(restored);
    }

    private Specification<LessonPlan> resolveGradeSpecification(String grade) {
        try {
            Long gradeId = Long.parseLong(grade);
            return LessonPlanSpecification.hasGradeId(gradeId);
        } catch (NumberFormatException ex) {
            return LessonPlanSpecification.hasGradeNameLike(grade);
        }
    }

    private void mapToEntity(LessonPlanRequest request, LessonPlan target, boolean isCreate) {
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + request.getGradeId()));
        if (Boolean.TRUE.equals(grade.getIsDeleted())) {
            throw new RuntimeException("Grade is deleted");
        }
        target.setGrade(grade);

        Lesson lesson = null;
        if (request.getLessonId() != null) {
            lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + request.getLessonId()));
            if (Boolean.TRUE.equals(lesson.getIsDeleted())) {
                throw new RuntimeException("Lesson is deleted");
            }
        }
        target.setLesson(lesson);

        target.setTitle(request.getTitle());
        target.setSubject("Ngữ văn");
        target.setStatus(parseStatus(request.getStatus()));
        target.setDuration(request.getDuration());
        target.setStudents(request.getStudents());

        target.getObjectives().clear();
        if (request.getObjectives() != null) {
            target.getObjectives().addAll(request.getObjectives());
        }

        target.getMaterials().clear();
        if (request.getMaterials() != null) {
            target.getMaterials().addAll(request.getMaterials());
        }

        target.getActivities().clear();
        if (request.getActivities() != null) {
            List<LessonPlanActivity> activities = new ArrayList<>();
            for (int i = 0; i < request.getActivities().size(); i++) {
                LessonPlanActivityRequest activityRequest = request.getActivities().get(i);
                LessonPlanActivity activity = LessonPlanActivity.builder()
                        .uid(Optional.ofNullable(activityRequest.getUid()).orElse(UUID.randomUUID().toString()))
                        .title(activityRequest.getTitle())
                        .description(activityRequest.getDescription())
                        .duration(activityRequest.getDuration())
                        .type(parseActivityType(activityRequest.getType()))
                        .orderIndex(activityRequest.getOrder() != null ? activityRequest.getOrder() : i)
                        .build();
                activities.add(activity);
            }
            target.getActivities().addAll(activities);
        }

        LessonPlanAssessmentRequest assessmentRequest = request.getAssessment();
        target.setAssessmentType(parseAssessmentType(assessmentRequest != null ? assessmentRequest.getType() : null));

        target.getAssessmentQuestions().clear();
        if (assessmentRequest != null && assessmentRequest.getQuestions() != null) {
            target.getAssessmentQuestions().addAll(assessmentRequest.getQuestions());
        }

        target.getAssessmentCriteria().clear();
        if (assessmentRequest != null && assessmentRequest.getCriteria() != null) {
            target.getAssessmentCriteria().addAll(assessmentRequest.getCriteria());
        }

        target.setAssessmentPoints(assessmentRequest != null ? assessmentRequest.getPoints() : null);

        if (isCreate || request.getCreatedById() != null) {
            target.setCreatedById(request.getCreatedById());
        }
    }

    private void ensureCollectionsInitialized(LessonPlan lessonPlan) {
        if (lessonPlan.getObjectives() == null) {
            lessonPlan.setObjectives(new ArrayList<>());
        }
        if (lessonPlan.getMaterials() == null) {
            lessonPlan.setMaterials(new ArrayList<>());
        }
        if (lessonPlan.getActivities() == null) {
            lessonPlan.setActivities(new ArrayList<>());
        }
        if (lessonPlan.getAssessmentQuestions() == null) {
            lessonPlan.setAssessmentQuestions(new ArrayList<>());
        }
        if (lessonPlan.getAssessmentCriteria() == null) {
            lessonPlan.setAssessmentCriteria(new ArrayList<>());
        }
    }

    private LessonPlanResponse toResponse(LessonPlan lessonPlan) {
        return LessonPlanResponse.builder()
                .id(lessonPlan.getId() != null ? String.valueOf(lessonPlan.getId()) : null)
                .gradeId(Optional.ofNullable(lessonPlan.getGrade()).map(Grade::getId).orElse(null))
                .grade(formatGradeName(Optional.ofNullable(lessonPlan.getGrade()).map(Grade::getName).orElse(null)))
                .lessonId(Optional.ofNullable(lessonPlan.getLesson()).map(Lesson::getId).orElse(null))
                .lesson(Optional.ofNullable(lessonPlan.getLesson()).map(Lesson::getName).orElse(null))
                .title(lessonPlan.getTitle())
                .duration(lessonPlan.getDuration())
                .students(lessonPlan.getStudents())
                .objectives(new ArrayList<>(lessonPlan.getObjectives()))
                .materials(new ArrayList<>(lessonPlan.getMaterials()))
                .activities(lessonPlan.getActivities().stream()
                        .map(activity -> LessonPlanActivityResponse.builder()
                                .uid(activity.getUid())
                                .title(activity.getTitle())
                                .description(activity.getDescription())
                                .duration(activity.getDuration())
                                .type(activity.getType() != null ? activity.getType().name().toLowerCase() : null)
                                .order(activity.getOrderIndex())
                                .build())
                        .collect(Collectors.toList()))
                .assessment(LessonPlanAssessmentResponse.builder()
                        .type(lessonPlan.getAssessmentType() != null ? lessonPlan.getAssessmentType().name().toLowerCase() : null)
                        .questions(new ArrayList<>(lessonPlan.getAssessmentQuestions()))
                        .criteria(new ArrayList<>(lessonPlan.getAssessmentCriteria()))
                        .points(lessonPlan.getAssessmentPoints())
                        .build())
                .status(lessonPlan.getStatus() != null ? lessonPlan.getStatus().name().toLowerCase() : null)
                .createdAt(lessonPlan.getCreatedAt())
                .updatedAt(lessonPlan.getUpdatedAt())
                .createdBy(lessonPlan.getCreatedBy())
                .createdById(lessonPlan.getCreatedById())
                .build();
    }

    private String formatGradeName(String gradeName) {
        if (gradeName == null || gradeName.isBlank()) {
            return null;
        }
        String trimmed = gradeName.trim();
        if (trimmed.toLowerCase().startsWith("lớp ")) {
            return trimmed.substring(4).trim();
        }
        if (trimmed.toLowerCase().startsWith("lop ")) {
            return trimmed.substring(4).trim();
        }
        return trimmed;
    }

    private LessonPlanStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return LessonPlanStatus.DRAFT;
        }
        try {
            return LessonPlanStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid lesson plan status: " + status);
        }
    }

    private LessonActivityType parseActivityType(String type) {
        if (type == null || type.isBlank()) {
            return LessonActivityType.MAIN_ACTIVITY;
        }
        try {
            return LessonActivityType.valueOf(type.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid activity type: " + type);
        }
    }

    private AssessmentType parseAssessmentType(String assessmentType) {
        if (assessmentType == null || assessmentType.isBlank()) {
            return null;
        }
        try {
            return AssessmentType.valueOf(assessmentType.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid assessment type: " + assessmentType);
        }
    }
}

