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
    private Long lessonId;
    private Long levelId;
    private Integer quantity;
}


