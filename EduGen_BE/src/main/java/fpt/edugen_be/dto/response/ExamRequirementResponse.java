package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamRequirementResponse {
    private Long id;
    private Long examId;
    private Long matrixDetailId;
    private Long topicId;
    private String topicName;
    private Long levelId;
    private String levelName;
    private String questionType;
    private Long skillId;
    private String skillName;
    private Integer requiredQuantity;
    private Integer currentQuantity;
    private Boolean fulfilled;
    private Integer remainingQuantity;
    private List<Long> lessonIds;
    private List<String> lessonNames;
}

