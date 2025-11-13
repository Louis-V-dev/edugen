package fpt.edugen_be.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import fpt.edugen_be.enums.QuestionTypeEnums;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class QuestionResponse implements Serializable {

    Long questionId;

    QuestionTypeEnums questionType;

    String questionText;

    String explanationText;

    String imgUrl;

    LevelResponse level; // Level entity response thay vì enum

    Long gradeId;

    String gradeName;

    Long lessonId;

    String lessonName;

    Long topicId;

    String topicName;

    Boolean isDeleted;

    Boolean isActive;

    LocalDateTime createdAt;

    LocalDateTime updatedAt;

    List<OptionResponse> options;
}
