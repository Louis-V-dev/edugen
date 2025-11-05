package fpt.edugen_be.mapper;

import fpt.edugen_be.dto.response.LessonPlanActivityResponse;
import fpt.edugen_be.entity.LessonPlanActivity;
import fpt.edugen_be.enums.LessonActivityType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LessonPlanActivityMapper {

    @Mapping(target = "type", source = "type", qualifiedByName = "activityTypeToString")
    @Mapping(target = "order", source = "orderIndex")
    LessonPlanActivityResponse toResponse(LessonPlanActivity activity);

    @Named("activityTypeToString")
    default String activityTypeToString(LessonActivityType type) {
        return type != null ? type.name().toLowerCase() : null;
    }
}

