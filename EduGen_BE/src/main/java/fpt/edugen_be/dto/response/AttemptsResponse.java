package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttemptsResponse {
    private Long id;
    private Long userId;
    private Long examId;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Double score;
    private String status;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}

