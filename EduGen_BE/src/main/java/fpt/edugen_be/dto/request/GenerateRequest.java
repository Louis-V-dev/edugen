package fpt.edugen_be.dto.request;

import fpt.edugen_be.enums.QuestionTypeEnums;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateRequest {
    private int grade;
    private String topic;
    private String difficulty;
    private int count;
    private QuestionTypeEnums questionType;
}
