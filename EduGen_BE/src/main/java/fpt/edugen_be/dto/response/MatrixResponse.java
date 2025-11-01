package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixResponse {
    private Long id;
    private Long gradeId;
    private String name;
    private Integer totalQuestions;
}


