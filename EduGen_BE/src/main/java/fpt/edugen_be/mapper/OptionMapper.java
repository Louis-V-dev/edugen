package fpt.edugen_be.mapper;

import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import fpt.edugen_be.entity.OptionEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface OptionMapper {

    @Mapping(target = "optionId", ignore = true)
    @Mapping(target = "questionOptions", ignore = true)
    @Mapping(target = "orderIndex", ignore = true)
    OptionEntity toEntity(CreationOptionRequest optionRequest);

    OptionResponse toResponse(OptionEntity optionEntity);

    @Mapping(target = "optionId", ignore = true)
    @Mapping(target = "questionOptions", ignore = true)
    @Mapping(target = "orderIndex", ignore = true)
    void toUpdate(@MappingTarget OptionEntity optionEntity, UpdationOptionRequest optionRequest);

    // Alias for backward compatibility
    default OptionEntity toOptionEntity(CreationOptionRequest optionRequest) {
        return toEntity(optionRequest);
    }

    default OptionResponse toOptionResponse(OptionEntity optionEntity) {
        return toResponse(optionEntity);
    }
}
