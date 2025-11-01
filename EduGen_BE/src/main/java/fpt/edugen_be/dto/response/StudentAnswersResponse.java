package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAnswersResponse {
    private Long id;
    private Long attemptId;
    private Long examQuestionId;
    private String answerText;
    private Boolean isCorrect;
    private Double pointsEarned;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
}

