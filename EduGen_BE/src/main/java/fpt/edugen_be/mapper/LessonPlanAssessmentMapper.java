package fpt.edugen_be.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

/**
 * Placeholder mapper for LessonPlanAssessment if needed in the future.
 * Currently, assessment mapping is handled directly in LessonPlanMapper.
 */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LessonPlanAssessmentMapper {
    // This mapper can be extended in the future if needed
}

