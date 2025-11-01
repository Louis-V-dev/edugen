package fpt.edugen_be.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import fpt.edugen_be.base.BaseEntity;
import fpt.edugen_be.enums.QuestionTypeEnums;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@EqualsAndHashCode(callSuper = false)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class OptionResponse extends BaseEntity {

    UUID optionId;

    String optionText;

    String explanationOption;

    Boolean isCorrect;

    Boolean isDeleted;

    Boolean isActive;

    LocalDateTime createdAt;

    LocalDateTime updatedAt;

    Integer orderIndex;

}
