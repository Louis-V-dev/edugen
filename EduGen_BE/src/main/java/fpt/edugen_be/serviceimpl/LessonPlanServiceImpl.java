package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.LessonConstant;
import fpt.edugen_be.constant.LessonPlanConstant;
import fpt.edugen_be.dto.request.LessonPlanRequest;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.dto.response.PaginatedResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.enums.LessonPlanStatus;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.mapper.LessonPlanMapper;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonPlanRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.specification.LessonPlanSpecification;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.LessonPlanService;
import fpt.edugen_be.util.PDFGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class LessonPlanServiceImpl implements LessonPlanService {

    private final LessonPlanRepository lessonPlanRepository;
    private final GradeRepository gradeRepository;
    private final LessonRepository lessonRepository;
    private final LessonPlanMapper lessonPlanMapper;
    private final PDFGenerator pdfGenerator;
    
    @Lazy
    @Autowired
    private DashboardService dashboardService;

    @Override
    public PaginatedResponse<LessonPlanResponse> search(int page, int limit, String grade, String status) {
        log.info(LessonPlanConstant.LOG_INFO_SEARCHING_LESSON_PLAN, page, limit, grade, status);
        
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
                .map(lessonPlanMapper::toResponse)
                .toList();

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
    public LessonPlanResponse getById(Long id) {
        log.info(LessonPlanConstant.LOG_INFO_SHOWING_LESSON_PLAN, id);
        LessonPlan lessonPlan = lessonPlanRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> {
                    log.warn(LessonPlanConstant.LOG_FAILED_LESSON_PLAN_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonPlanConstant.MESSAGE_FAILED_LESSON_PLAN_NOT_FOUND);
                });
        return lessonPlanMapper.toResponse(lessonPlan);
    }

    @Override
    public LessonPlanResponse create(LessonPlanRequest request) {
        log.info(LessonPlanConstant.LOG_INFO_CREATING_LESSON_PLAN, request.getTitle());
        LessonPlan lessonPlan = lessonPlanMapper.toEntity(request);
        ensureCollectionsInitialized(lessonPlan);
        setEntityRelationships(lessonPlan, request);
        LessonPlan saved = lessonPlanRepository.save(lessonPlan);
        log.info(LessonPlanConstant.LOG_SUCCESS_CREATE_LESSON_PLAN, saved.getId());
        dashboardService.triggerDashboardUpdate();
        return lessonPlanMapper.toResponse(saved);
    }

    @Override
    public LessonPlanResponse update(Long id, LessonPlanRequest request) {
        log.info(LessonPlanConstant.LOG_INFO_UPDATING_LESSON_PLAN, id);
        LessonPlan existing = lessonPlanRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LessonPlanConstant.LOG_FAILED_LESSON_PLAN_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonPlanConstant.MESSAGE_FAILED_LESSON_PLAN_NOT_FOUND);
                });

        if (existing.isDeleted()) {
            log.warn(LessonPlanConstant.LOG_FAILED_UPDATE_LESSON_PLAN, id);
            throw new IllegalStateException(LessonPlanConstant.MESSAGE_FAILED_LESSON_PLAN_DELETED);
        }

        ensureCollectionsInitialized(existing);
        clearCollections(existing);
        lessonPlanMapper.updateEntity(existing, request);
        // Note: createdById is not updated in update operations to preserve original creator
        setEntityRelationships(existing, request);
        LessonPlan updated = lessonPlanRepository.save(existing);
        log.info(LessonPlanConstant.LOG_SUCCESS_UPDATE_LESSON_PLAN, id);
        dashboardService.triggerDashboardUpdate();
        return lessonPlanMapper.toResponse(updated);
    }

    @Override
    public void delete(Long id) {
        log.info(LessonPlanConstant.LOG_INFO_DELETING_LESSON_PLAN, id);
        LessonPlan lessonPlan = lessonPlanRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LessonPlanConstant.LOG_FAILED_LESSON_PLAN_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonPlanConstant.MESSAGE_FAILED_LESSON_PLAN_NOT_FOUND);
                });
        if (!lessonPlan.isDeleted()) {
            lessonPlan.setDeleted(true);
            lessonPlanRepository.save(lessonPlan);
            log.info(LessonPlanConstant.LOG_SUCCESS_DELETE_LESSON_PLAN, id);
            dashboardService.triggerDashboardUpdate();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public long getTotalLessonPlans() {
        return lessonPlanRepository.findAll().stream()
                .filter(plan -> !plan.isDeleted())
                .count();
    }

    @Override
    @Transactional(readOnly = true)
    public double getCompletionRate(long totalLessonPlans) {
        if (totalLessonPlans == 0) {
            return 0.0;
        }
        long publishedLessonPlans = lessonPlanRepository.findAll().stream()
                .filter(plan -> !plan.isDeleted() && plan.getStatus() != null)
                .filter(plan -> plan.getStatus() == LessonPlanStatus.PUBLISHED)
                .count();
        return (double) publishedLessonPlans / totalLessonPlans * 100;
    }

    @Override
    public LessonPlanResponse restore(Long id) {
        log.info(LessonPlanConstant.LOG_INFO_RESTORING_LESSON_PLAN, id);
        LessonPlan lessonPlan = lessonPlanRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LessonPlanConstant.LOG_FAILED_LESSON_PLAN_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonPlanConstant.MESSAGE_FAILED_LESSON_PLAN_NOT_FOUND);
                });
        if (!lessonPlan.isDeleted()) {
            log.warn(LessonPlanConstant.LOG_FAILED_RESTORE_LESSON_PLAN, id);
            throw new IllegalStateException(LessonPlanConstant.MESSAGE_FAILED_LESSON_PLAN_NOT_DELETED);
        }
        lessonPlan.setDeleted(false);
        LessonPlan restored = lessonPlanRepository.save(lessonPlan);
        log.info(LessonPlanConstant.LOG_SUCCESS_RESTORE_LESSON_PLAN, id);
        dashboardService.triggerDashboardUpdate();
        return lessonPlanMapper.toResponse(restored);
    }

    private Specification<LessonPlan> resolveGradeSpecification(String grade) {
        try {
            Long gradeId = Long.parseLong(grade);
            return LessonPlanSpecification.hasGradeId(gradeId);
        } catch (NumberFormatException ex) {
            return LessonPlanSpecification.hasGradeNameLike(grade);
        }
    }

    /**
     * Sets entity relationships (Grade and Lesson) that require repository lookups.
     * This cannot be handled by MapStruct as it requires database access.
     */
    private void setEntityRelationships(LessonPlan target, LessonPlanRequest request) {
        // Set Grade relationship
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });
        if (grade.isDeleted()) {
            log.warn(LessonPlanConstant.LOG_FAILED_GRADE_DELETED, request.getGradeId());
            throw new IllegalStateException(LessonPlanConstant.MESSAGE_FAILED_GRADE_DELETED);
        }
        target.setGrade(grade);

        Lesson lesson = lessonRepository.findById(request.getLessonId())
                .orElseThrow(() -> {
                    log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, request.getLessonId());
                    return new ResourceNotFoundException(LessonConstant.MESSAGE_FAILED_LESSON_NOT_FOUND);
                });
        if (lesson.isDeleted()) {
            log.warn(LessonPlanConstant.LOG_FAILED_LESSON_DELETED, request.getLessonId());
            throw new IllegalStateException(LessonPlanConstant.MESSAGE_FAILED_LESSON_DELETED);
        }
        // Verify lesson belongs to the grade
        if (!lesson.getGrade().getGradeId().equals(request.getGradeId())) {
            log.warn(LessonPlanConstant.LOG_FAILED_LESSON_NOT_FOUND, "Lesson does not belong to the specified grade");
            throw new IllegalArgumentException("Bài học không thuộc khối lớp được chỉ định");
        }
        // Verify lesson has curriculum semester (required)
        if (lesson.getCurriculumSemester() == null) {
            log.warn(LessonPlanConstant.LOG_FAILED_LESSON_NOT_FOUND, "Lesson must belong to a curriculum semester");
            throw new IllegalArgumentException("Bài học phải thuộc một học kỳ của giáo trình");
        }
        target.setLesson(lesson);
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

    /**
     * Clears collections before updating to ensure proper replacement.
     */
    private void clearCollections(LessonPlan lessonPlan) {
        lessonPlan.getObjectives().clear();
        lessonPlan.getMaterials().clear();
        lessonPlan.getActivities().clear();
        lessonPlan.getAssessmentQuestions().clear();
        lessonPlan.getAssessmentCriteria().clear();
    }

    /**
     * Helper method to parse status string for filtering/search purposes.
     * This is a simple utility method used for query specification.
     */
    private LessonPlanStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return LessonPlanStatus.DRAFT;
        }
        try {
            return LessonPlanStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            log.warn(LessonPlanConstant.LOG_FAILED_INVALID_STATUS, status);
            throw new IllegalArgumentException(LessonPlanConstant.MESSAGE_FAILED_INVALID_STATUS);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportToPdf(Long id) {
        log.info("Exporting lesson plan {} to PDF", id);
        LessonPlanResponse lessonPlan = getById(id);
        Resource pdfResource = pdfGenerator.generateLessonPlanPDF(lessonPlan);
        try {
            byte[] bytes = pdfResource.getInputStream().readAllBytes();
            if (bytes == null || bytes.length == 0) {
                throw new RuntimeException("Generated PDF is empty");
            }
            return bytes;
        } catch (IOException e) {
            log.error("Error reading PDF resource", e);
            throw new RuntimeException("Failed to export lesson plan to PDF", e);
        }
    }

}
