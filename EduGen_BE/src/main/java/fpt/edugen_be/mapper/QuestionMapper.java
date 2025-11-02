package fpt.edugen_be.mapper;

import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.question.UpdationQuestionRequest;
import fpt.edugen_be.dto.response.QuestionResponse;
import fpt.edugen_be.entity.QuestionEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface QuestionMapper {

    @Mapping(target = "questionId", ignore = true)
    @Mapping(target = "questionOptions", ignore = true)
    @Mapping(target = "level", ignore = true)
    @Mapping(target = "questionType", ignore = true)
    @Mapping(target = "search", ignore = true)
    @Mapping(target = "creator", ignore = true)
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "points", ignore = true)
    QuestionEntity toEntity(CreationQuestionRequest question);

    @Mapping(target = "options", ignore = true)
    @Mapping(target = "level", ignore = true)
    QuestionResponse toResponse(QuestionEntity question);

    @Mapping(target = "questionId", ignore = true)
    @Mapping(target = "questionOptions", ignore = true)
    @Mapping(target = "level", ignore = true)
    @Mapping(target = "questionType", ignore = true)
    @Mapping(target = "search", ignore = true)
    @Mapping(target = "creator", ignore = true)
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "points", ignore = true)
    void toUpdate(@MappingTarget QuestionEntity question, UpdationQuestionRequest questionRequest);
}
