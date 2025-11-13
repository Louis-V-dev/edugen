package fpt.edugen_be.dto.request;

import fpt.edugen_be.enums.QuestionTypeEnums;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateRequest {
    private Long gradeId;
    private Long lessonId;
    private String difficulty;
    private int count;
    private QuestionTypeEnums questionType;
}
