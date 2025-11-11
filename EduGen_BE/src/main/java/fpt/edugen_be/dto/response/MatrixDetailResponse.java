package fpt.edugen_be.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixDetailResponse {
    private Long id;
    private Long matrixId;
    private String matrixName;
    private Long topicId;
    private String topicName;
    private Long levelId;
    private String levelName;
    private Long questionTypeId;
    private String questionTypeName;
    private Long skillId;
    private String skillName;
    private Integer quantity;
}


