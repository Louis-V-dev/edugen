package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamResponse {
    private Long id;
    private MatrixResponse matrix;
    private String name;
    private String description;
    private Integer durationMinutes;
    private Integer totalPoints;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}

