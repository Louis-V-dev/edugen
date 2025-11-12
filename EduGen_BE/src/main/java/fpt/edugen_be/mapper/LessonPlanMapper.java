package fpt.edugen_be.mapper;

import fpt.edugen_be.constant.LessonPlanConstant;
import fpt.edugen_be.dto.request.LessonPlanActivityRequest;
import fpt.edugen_be.dto.request.LessonPlanRequest;
import fpt.edugen_be.dto.response.LessonPlanAssessmentResponse;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.entity.LessonPlanActivity;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.LessonActivityType;
import fpt.edugen_be.enums.LessonPlanStatus;
import org.mapstruct.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Mapper(
    componentModel = "spring",
    unmappedTargetPolicy = ReportingPolicy.IGNORE,
    uses = {LessonPlanActivityMapper.class, LessonPlanAssessmentMapper.class}
)
public interface LessonPlanMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "grade", ignore = true)
    @Mapping(target = "lesson", ignore = true)
    @Mapping(target = "subject", constant = "Literature")
    @Mapping(target = "status", source = "status", qualifiedByName = "parseStatus")
    @Mapping(target = "objectives", source = "objectives")
    @Mapping(target = "materials", source = "materials")
    @Mapping(target = "activities", source = "activities", qualifiedByName = "mapActivities")
    @Mapping(target = "assessmentType", source = "assessment.type", qualifiedByName = "parseAssessmentType")
    @Mapping(target = "assessmentQuestions", source = "assessment.questions")
    @Mapping(target = "assessmentCriteria", source = "assessment.criteria")
    @Mapping(target = "assessmentPoints", source = "assessment.points")
    @Mapping(target = "createdById", source = "createdById")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    LessonPlan toEntity(LessonPlanRequest request);

    @Mapping(target = "id", source = "id", qualifiedByName = "idToString")
    @Mapping(target = "gradeId", source = "grade.gradeId")
    @Mapping(target = "grade", source = "grade.gradeName", qualifiedByName = "formatGradeName")
    @Mapping(target = "lessonId", source = "lesson.id")
    @Mapping(target = "lesson", source = "lesson.lessonName")
    @Mapping(target = "objectives", source = "objectives")
    @Mapping(target = "materials", source = "materials")
    @Mapping(target = "activities", source = "activities")
    @Mapping(target = "assessment", source = ".", qualifiedByName = "mapAssessmentResponse")
    @Mapping(target = "status", source = "status", qualifiedByName = "statusToString")
    LessonPlanResponse toResponse(LessonPlan lessonPlan);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "grade", ignore = true)
    @Mapping(target = "lesson", ignore = true)
    @Mapping(target = "subject", constant = "Ngữ văn")
    @Mapping(target = "status", source = "status", qualifiedByName = "parseStatus")
    @Mapping(target = "objectives", source = "objectives")
    @Mapping(target = "materials", source = "materials")
    @Mapping(target = "activities", source = "activities", qualifiedByName = "mapActivities")
    @Mapping(target = "assessmentType", source = "assessment.type", qualifiedByName = "parseAssessmentType")
    @Mapping(target = "assessmentQuestions", source = "assessment.questions")
    @Mapping(target = "assessmentCriteria", source = "assessment.criteria")
    @Mapping(target = "assessmentPoints", source = "assessment.points")
    @Mapping(target = "createdById", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "updatedBy", ignore = true)
    void updateEntity(@MappingTarget LessonPlan target, LessonPlanRequest request);

    @Named("idToString")
    default String idToString(Long id) {
        return id != null ? String.valueOf(id) : null;
    }

    @Named("formatGradeName")
    default String formatGradeName(String gradeName) {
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

    @Named("parseStatus")
    default LessonPlanStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return LessonPlanStatus.DRAFT;
        }
        try {
            return LessonPlanStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(LessonPlanConstant.MESSAGE_FAILED_INVALID_STATUS);
        }
    }

    @Named("statusToString")
    default String statusToString(LessonPlanStatus status) {
        return status != null ? status.name().toLowerCase() : null;
    }

    @Named("parseAssessmentType")
    default AssessmentType parseAssessmentType(String assessmentType) {
        if (assessmentType == null || assessmentType.isBlank()) {
            return null;
        }
        try {
            return AssessmentType.valueOf(assessmentType.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(LessonPlanConstant.MESSAGE_FAILED_INVALID_ASSESSMENT_TYPE);
        }
    }

    @Named("mapActivities")
    default List<LessonPlanActivity> mapActivities(List<LessonPlanActivityRequest> activities) {
        if (activities == null || activities.isEmpty()) {
            return new ArrayList<>();
        }
        List<LessonPlanActivity> result = new ArrayList<>();
        for (int i = 0; i < activities.size(); i++) {
            LessonPlanActivityRequest activityRequest = activities.get(i);
            LessonPlanActivity activity = LessonPlanActivity.builder()
                    .uid(Optional.ofNullable(activityRequest.getUid())
                            .orElse(UUID.randomUUID().toString()))
                    .title(activityRequest.getTitle())
                    .description(activityRequest.getDescription())
                    .duration(activityRequest.getDuration())
                    .type(parseActivityType(activityRequest.getType()))
                    .orderIndex(activityRequest.getOrder() != null ? activityRequest.getOrder() : i)
                    .build();
            result.add(activity);
        }
        return result;
    }

    default LessonActivityType parseActivityType(String type) {
        if (type == null || type.isBlank()) {
            return LessonActivityType.MAIN_ACTIVITY;
        }
        try {
            return LessonActivityType.valueOf(type.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(LessonPlanConstant.MESSAGE_FAILED_INVALID_ACTIVITY_TYPE);
        }
    }

    @Named("mapAssessmentResponse")
    default LessonPlanAssessmentResponse mapAssessmentResponse(LessonPlan lessonPlan) {
        if (lessonPlan == null) {
            return null;
        }
        return LessonPlanAssessmentResponse.builder()
                .type(lessonPlan.getAssessmentType() != null
                        ? lessonPlan.getAssessmentType().name().toLowerCase()
                        : null)
                .questions(lessonPlan.getAssessmentQuestions() != null
                        ? new ArrayList<>(lessonPlan.getAssessmentQuestions())
                        : new ArrayList<>())
                .criteria(lessonPlan.getAssessmentCriteria() != null
                        ? new ArrayList<>(lessonPlan.getAssessmentCriteria())
                        : new ArrayList<>())
                .points(lessonPlan.getAssessmentPoints())
                .build();
    }
}

